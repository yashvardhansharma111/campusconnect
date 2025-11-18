import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import User from '@/lib/models/User';

const ADMIN_EMAIL = 'avni@gmail.com';
const ADMIN_PASSWORD = 'avni123';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Check if admin login
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      return NextResponse.json({ valid: true, role: 'admin' }, { status: 200 });
    }

    // Student login verification
    await connectDB();
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { valid: false, error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return NextResponse.json(
        { valid: false, error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    return NextResponse.json({ valid: true, role: 'student' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { valid: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

