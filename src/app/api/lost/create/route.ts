import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import LostItem from '@/lib/models/LostItem';
import User from '@/lib/models/User'; // Import User model to ensure it's registered
import { studentAuthMiddleware } from '@/lib/authMiddleware';

export async function POST(request: NextRequest) {
  try {
    const authResult = studentAuthMiddleware(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    await connectDB();

    const { title, description, imageUrl } = await request.json();

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }

    console.log('📦 MongoDB: Creating new lost item in database...');
    const lostItem = await LostItem.create({
      title,
      description,
      imageUrl: imageUrl || '', // Make imageUrl optional
      postedBy: authResult.payload.userId,
    });
    
    console.log(`✅ MongoDB: Lost item created successfully with ID: ${lostItem._id}`);
    return NextResponse.json(
      { message: 'Lost item created successfully', item: lostItem },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('❌ MongoDB: Error creating lost item:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

