'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import Input from '@/components/Input';
import Button from '@/components/Button';
import OTPVerification from '@/components/OTPVerification';

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showOTP, setShowOTP] = useState(false);
  const [pendingSignup, setPendingSignup] = useState<{ name: string; email: string; password: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    try {
      // Check if user already exists
      const checkResponse = await axios.post('/api/auth/signup/check', {
        email: formData.email,
      });

      if (checkResponse.data.exists) {
        setError('User already exists');
        setIsLoading(false);
        return;
      }

      // Store signup data and send OTP
      setPendingSignup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      // Send OTP
      await axios.post('/api/auth/otp/send', {
        email: formData.email,
        purpose: 'signup',
      });

      setShowOTP(true);
    } catch (err: any) {
      if (err.response?.status === 400 && err.response?.data?.error === 'User already exists') {
        setError('User already exists');
      } else {
        setError(err.response?.data?.error || 'Signup failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPVerify = async (otp: string) => {
    if (!pendingSignup) return;

    setIsLoading(true);
    setError('');

    try {
      // Complete signup after OTP verification
      const response = await axios.post('/api/auth/signup', {
        name: pendingSignup.name,
        email: pendingSignup.email,
        password: pendingSignup.password,
        otp: otp,
      });
      
      if (response.data) {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Signup failed');
      setShowOTP(false);
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!pendingSignup) return;
    // OTP resend is handled by OTPVerification component
  };

  if (showOTP && pendingSignup) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-sm border border-gray-200">
          <OTPVerification
            email={pendingSignup.email}
            purpose="signup"
            onVerify={handleOTPVerify}
            onResend={handleResendOTP}
          />
          <button
            onClick={() => {
              setShowOTP(false);
              setPendingSignup(null);
            }}
            className="text-sm text-gray-600 hover:text-gray-800 text-center w-full"
          >
            ← Back to signup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-sm border border-gray-200">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">Create Account</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Join Campus Connect Hub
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
              label="Full Name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="John Doe"
            />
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
            <Input
              label="Confirm Password"
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              placeholder="••••••••"
            />
          </div>
          <Button type="submit" isLoading={isLoading} className="w-full">
            Sign Up
          </Button>
          <p className="text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="text-sky-500 hover:text-sky-600 font-medium">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

