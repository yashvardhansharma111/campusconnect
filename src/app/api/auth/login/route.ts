import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import User from '@/lib/models/User';
import { generateToken } from '@/lib/jwt';
import { verifyOTP } from '@/lib/otp';

const ADMIN_EMAIL = 'avni@gmail.com';
const ADMIN_PASSWORD = 'avni123';

export async function POST(request: NextRequest) {
  try {
    const { email, password, otp } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Check if admin login first - admin doesn't need OTP
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const token = generateToken(
        {
          userId: 'admin',
          email: ADMIN_EMAIL,
          role: 'admin',
        },
        true
      );

      const response = NextResponse.json(
        { message: 'Admin login successful', role: 'admin' },
        { status: 200 }
      );

      response.cookies.set('adminToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });

      console.log('✅ Login: Admin token cookie set successfully');
      return response;
    }

    // For students, OTP is required
    if (!otp) {
      return NextResponse.json(
        { error: 'OTP verification required' },
        { status: 400 }
      );
    }
    
    // Verify OTP for students (this will also remove it from cache)
    const isOTPValid = verifyOTP(email, otp, 'login');
    if (!isOTPValid) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    // Student login
    await connectDB();
    console.log(`👤 MongoDB: Searching for user with email: ${email}`);
    const user = await User.findOne({ email });

    if (!user) {
      console.log('❌ MongoDB: User not found in database');
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    console.log(`✅ MongoDB: User found in database with ID: ${user._id}`);
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: 'student',
    });

    const response = NextResponse.json(
      { message: 'Login successful', user: { id: user._id.toString(), name: user.name, email: user.email }, role: 'student' },
      { status: 200 }
    );

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    console.log('✅ Login: Token cookie set successfully');
    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

