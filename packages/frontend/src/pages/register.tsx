import React from 'react';
import Link from 'next/link';
import { Layout } from '@components/Layout';
import { RegisterForm } from '@components/auth/RegisterForm';

const Register: React.FC = () => {
  return (
    <Layout title="Register - XMillie">
      <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="card">
            <h1 className="text-3xl font-bold text-center mb-2 text-indigo-600">XMillie</h1>
            <p className="text-center text-slate-600 mb-8">Create your account</p>
            <RegisterForm />
            <p className="text-center text-slate-600 mt-6">
              Already have an account?{' '}
              <Link href="/login" className="text-indigo-600 font-semibold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Register;
