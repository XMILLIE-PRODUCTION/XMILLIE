import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterForm: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
        data
      );
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="card text-center">
        <h2 className="text-2xl font-bold text-green-600 mb-4">Registration Successful!</h2>
        <p>Please verify your email to continue.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div>
        <label className="label">First Name</label>
        <input
          type="text"
          placeholder="John"
          className="input"
          {...register('firstName')}
        />
        {errors.firstName && (
          <span className="text-red-600 text-sm">{errors.firstName.message}</span>
        )}
      </div>

      <div>
        <label className="label">Last Name</label>
        <input
          type="text"
          placeholder="Doe"
          className="input"
          {...register('lastName')}
        />
        {errors.lastName && (
          <span className="text-red-600 text-sm">{errors.lastName.message}</span>
        )}
      </div>

      <div>
        <label className="label">Email</label>
        <input
          type="email"
          placeholder="john@example.com"
          className="input"
          {...register('email')}
        />
        {errors.email && (
          <span className="text-red-600 text-sm">{errors.email.message}</span>
        )}
      </div>

      <div>
        <label className="label">Password</label>
        <input
          type="password"
          placeholder="••••••••"
          className="input"
          {...register('password')}
        />
        {errors.password && (
          <span className="text-red-600 text-sm">{errors.password.message}</span>
        )}
      </div>

      <div>
        <label className="label">Confirm Password</label>
        <input
          type="password"
          placeholder="••••••••"
          className="input"
          {...register('confirmPassword')}
        />
        {errors.confirmPassword && (
          <span className="text-red-600 text-sm">{errors.confirmPassword.message}</span>
        )}
      </div>

      <button
        type="submit"
        className="btn btn-primary btn-md w-full"
        disabled={isLoading}
      >
        {isLoading ? 'Registering...' : 'Create Account'}
      </button>
    </form>
  );
};
