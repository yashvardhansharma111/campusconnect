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

    console.log('👥 MongoDB: Fetching all users from database...');
    const users = await User.find()
      .select('-passwordHash') // Exclude password hash
      .sort({ createdAt: -1 })
      .lean();
    
    const usersWithFormattedDates = users.map((user: any) => ({
      ...user,
      _id: user._id.toString(),
      createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
    }));
    
    console.log(`✅ MongoDB: Found ${usersWithFormattedDates.length} users in database`);
    return NextResponse.json({ users: usersWithFormattedDates }, { status: 200 });
  } catch (error: any) {
    console.error('❌ MongoDB: Error fetching users:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

