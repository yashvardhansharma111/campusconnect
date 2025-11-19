'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import Input from '@/components/Input';
import Button from '@/components/Button';
import OTPVerification from '@/components/OTPVerification';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showOTP, setShowOTP] = useState(false);
  const [pendingCredentials, setPendingCredentials] = useState<{ email: string; password: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // First verify credentials (without completing login)
      const response = await axios.post('/api/auth/login/verify', {
        email: formData.email,
        password: formData.password,
      });

      if (response.data.valid) {
        // If admin, login directly without OTP
        if (response.data.role === 'admin') {
          const loginResponse = await axios.post('/api/auth/login', {
            email: formData.email,
            password: formData.password,
          }, {
            withCredentials: true,
          });
          
          if (loginResponse.data.role === 'admin') {
            window.location.href = '/admin/dashboard';
          }
          return;
        }

        // For students, send OTP
        setPendingCredentials({ email: formData.email, password: formData.password });
        
        // Send OTP
        await axios.post('/api/auth/otp/send', {
          email: formData.email,
          purpose: 'login',
        });
        
        setShowOTP(true);
      } else {
        setError('Invalid credentials');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPVerify = async (otp: string) => {
    if (!pendingCredentials) return;

    setIsLoading(true);
    setError('');

    try {
      // Now complete the login with verified OTP
      const response = await axios.post('/api/auth/login', {
        email: pendingCredentials.email,
        password: pendingCredentials.password,
        otp: otp,
      }, {
        withCredentials: true,
      });
      
      if (response.data.role === 'admin') {
        window.location.href = '/admin/dashboard';
      } else {
        window.location.href = '/dashboard';
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
      setShowOTP(false);
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!pendingCredentials) return;
    // OTP resend is handled by OTPVerification component
  };

  if (showOTP && pendingCredentials) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-sm border border-gray-200">
          <OTPVerification
            email={pendingCredentials.email}
            purpose="login"
            onVerify={handleOTPVerify}
            onResend={handleResendOTP}
          />
          <button
            onClick={() => {
              setShowOTP(false);
              setPendingCredentials(null);
            }}
            className="text-sm text-gray-600 hover:text-gray-800 text-center w-full"
          >
            ← Back to login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-sm border border-gray-200">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">Welcome Back</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to your account
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          <div className="space-y-4">
            <Input
              label="Email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
            />
          </div>
          <Button type="submit" isLoading={isLoading} className="w-full">
            Sign In
          </Button>
          <p className="text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link href="/signup" className="text-sky-500 hover:text-sky-600 font-medium">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

