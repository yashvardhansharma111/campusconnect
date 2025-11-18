import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/lib/models/User';
import { adminAuthMiddleware } from '@/lib/adminMiddleware';

export async function GET(request: NextRequest) {
  try {
    const authResult = adminAuthMiddleware(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    await connectDB();

    console.log('📊 MongoDB: Fetching user statistics from database...');
    const userCount = await User.countDocuments();
    console.log(`✅ MongoDB: Total users in database: ${userCount}`);
    
    return NextResponse.json({ users: userCount }, { status: 200 });
  } catch (error: any) {
    console.error('❌ MongoDB: Error fetching stats:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

