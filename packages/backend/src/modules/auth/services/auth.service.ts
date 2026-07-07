import { Injectable, UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { v4 as uuid } from 'uuid';
import { RegisterDto } from '../dtos/auth/register.dto';
import { LoginDto } from '../dtos/auth/login.dto';
import { TokenPayload } from '../interfaces/token-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, phone, password, firstName, lastName, accountType } = registerDto;

    // Check if user already exists
    if (email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email },
      });
      if (existingUser) {
        throw new ConflictException('Email already registered');
      }
    }

    if (phone) {
      const existingUser = await this.prisma.user.findUnique({
        where: { phone },
      });
      if (existingUser) {
        throw new ConflictException('Phone number already registered');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      this.configService.get<number>('BCRYPT_ROUNDS', 10)
    );

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        phone,
        password: hashedPassword,
        firstName,
        lastName,
        accountType: accountType || 'PERSONAL',
        profile: {
          create: {
            username: this.generateUsername(firstName, lastName),
            displayName: `${firstName} ${lastName}`,
            qrCode: this.generateQRCode(),
          },
        },
        wallet: {
          create: {},
        },
        analytics: {
          create: {},
        },
      },
      include: {
        profile: true,
      },
    });

    // Generate email verification token
    if (email) {
      await this.createEmailVerificationToken(user.id);
    }

    // Generate phone verification token
    if (phone) {
      await this.createPhoneVerificationToken(user.id);
    }

    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      profile: user.profile,
      message: 'Registration successful. Please verify your email/phone.',
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password, rememberDevice } = loginDto;

    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password || '');
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user is active
    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException(`Account is ${user.status}`);
    }

    // Generate tokens
    const tokens = await this.generateTokens(user.id);

    // Record login
    await this.prisma.loginHistory.create({
      data: {
        userId: user.id,
        ipAddress: loginDto.ipAddress || 'unknown',
        userAgent: loginDto.userAgent,
        success: true,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        profile: user.profile,
      },
      tokens,
    };
  }

  async generateTokens(userId: string) {
    const payload: TokenPayload = { sub: userId };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_EXPIRATION', '1h'),
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d'),
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
    });

    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.authToken.create({
      data: {
        userId,
        token: refreshToken,
        type: 'REFRESH',
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: '1h',
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      // Check if token exists in database
      const token = await this.prisma.authToken.findUnique({
        where: { token: refreshToken },
      });

      if (!token || token.revokedAt) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(payload.sub);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, token: string) {
    await this.prisma.authToken.updateMany({
      where: { userId, type: 'REFRESH' },
      data: { revokedAt: new Date() },
    });
  }

  async verifyEmail(userId: string, token: string) {
    const authToken = await this.prisma.authToken.findUnique({
      where: { token },
    });

    if (!authToken || authToken.type !== 'EMAIL_VERIFICATION') {
      throw new BadRequestException('Invalid verification token');
    }

    if (authToken.expiresAt < new Date()) {
      throw new BadRequestException('Verification token expired');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { emailVerified: new Date() },
    });

    await this.prisma.authToken.delete({
      where: { id: authToken.id },
    });
  }

  async verifyPhone(userId: string, code: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // In production, verify with SMS service
    await this.prisma.user.update({
      where: { id: userId },
      data: { phoneVerified: new Date() },
    });
  }

  async requestPasswordReset(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const resetToken = this.generateResetToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    await this.prisma.authToken.create({
      data: {
        userId: user.id,
        token: resetToken,
        type: 'PASSWORD_RESET',
        expiresAt,
      },
    });

    // Send email with reset link
    // TODO: Implement email service

    return { message: 'Password reset email sent' };
  }

  async resetPassword(token: string, newPassword: string) {
    const authToken = await this.prisma.authToken.findUnique({
      where: { token },
    });

    if (!authToken || authToken.type !== 'PASSWORD_RESET') {
      throw new BadRequestException('Invalid reset token');
    }

    if (authToken.expiresAt < new Date()) {
      throw new BadRequestException('Reset token expired');
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      this.configService.get<number>('BCRYPT_ROUNDS', 10)
    );

    await this.prisma.user.update({
      where: { id: authToken.userId },
      data: { password: hashedPassword },
    });

    await this.prisma.authToken.delete({
      where: { id: authToken.id },
    });

    return { message: 'Password reset successful' };
  }

  async enableTwoFactor(userId: string, method: string) {
    // Generate secret for TOTP
    const secret = uuid();

    const twoFactorAuth = await this.prisma.twoFactorAuth.upsert({
      where: { userId },
      update: { method, secret, isEnabled: true, enabledAt: new Date() },
      create: { userId, method, secret, isEnabled: true, enabledAt: new Date() },
    });

    return { secret, qrCode: `otpauth://totp/XMillie:${userId}?secret=${secret}` };
  }

  async disableTwoFactor(userId: string) {
    await this.prisma.twoFactorAuth.update({
      where: { userId },
      data: { isEnabled: false },
    });

    return { message: '2FA disabled' };
  }

  private async createEmailVerificationToken(userId: string) {
    const token = uuid();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 1);

    await this.prisma.authToken.create({
      data: {
        userId,
        token,
        type: 'EMAIL_VERIFICATION',
        expiresAt,
      },
    });

    // Send verification email
    // TODO: Implement email service
  }

  private async createPhoneVerificationToken(userId: string) {
    const code = Math.random().toString().substring(2, 8);
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    await this.prisma.authToken.create({
      data: {
        userId,
        token: code,
        type: 'EMAIL_VERIFICATION',
        expiresAt,
      },
    });

    // Send verification SMS
    // TODO: Implement SMS service
  }

  private generateUsername(firstName: string, lastName: string): string {
    const baseUsername = `${firstName.toLowerCase()}${lastName.toLowerCase()}`.replace(/\s/g, '');
    return `${baseUsername}${Math.random().toString(36).substring(7)}`;
  }

  private generateQRCode(): string {
    return `https://qr.xmillie.com/${uuid()}`;
  }

  private generateResetToken(): string {
    return uuid();
  }
}
