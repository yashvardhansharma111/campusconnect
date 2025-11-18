import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import User from '@/lib/models/User';
import { generateToken } from '@/lib/jwt';
import { verifyOTP } from '@/lib/otp';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const { name, email, password, otp } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // OTP is required for signup (should be verified before reaching here)
    if (!otp) {
      return NextResponse.json(
        { error: 'OTP verification required' },
        { status: 400 }
      );
    }
    
    // Verify OTP (this will also remove it from cache)
    const isOTPValid = verifyOTP(email, otp, 'signup');
    if (!isOTPValid) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    console.log(`👤 MongoDB: Checking if user with email ${email} already exists...`);
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log(`⚠️ MongoDB: User with email ${email} already exists`);
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }
    console.log(`✅ MongoDB: Email ${email} is available`);

    const passwordHash = await bcrypt.hash(password, 10);
    console.log('👤 MongoDB: Creating new user in database...');
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'student',
    });
    
    console.log(`✅ MongoDB: User created successfully with ID: ${user._id}, Email: ${user.email}`);
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: 'student',
    });

    const response = NextResponse.json(
      { message: 'User created successfully', user: { id: user._id.toString(), name: user.name, email: user.email } },
      { status: 201 }
    );

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    console.log('✅ Signup: Token cookie set successfully');
    return response;
  } catch (error: any) {
    console.error('❌ MongoDB: Error creating user:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

