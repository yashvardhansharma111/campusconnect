import { NextRequest, NextResponse } from 'next/server';
import { checkOTP } from '@/lib/otp';

export async function POST(request: NextRequest) {
  try {
    const { email, otp, purpose } = await request.json();

    if (!email || !otp || !purpose) {
      return NextResponse.json(
        { error: 'Email, OTP, and purpose are required' },
        { status: 400 }
      );
    }

    if (purpose !== 'login' && purpose !== 'signup') {
      return NextResponse.json(
        { error: 'Purpose must be either "login" or "signup"' },
        { status: 400 }
      );
    }

    // Check OTP (without deleting - will be deleted in login/signup routes)
    const isValid = checkOTP(email, otp, purpose);

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: 'OTP verified successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('❌ Error verifying OTP:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

