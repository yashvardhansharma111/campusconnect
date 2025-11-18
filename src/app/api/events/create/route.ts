import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Event from '@/lib/models/Event';
import { adminAuthMiddleware } from '@/lib/adminMiddleware';

export async function POST(request: NextRequest) {
  try {
    const authResult = adminAuthMiddleware(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    await connectDB();

    const { title, description, date } = await request.json();

    if (!title || !description || !date) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    console.log('📅 MongoDB: Creating new event in database...');
    const event = await Event.create({
      title,
      description,
      date: new Date(date),
      createdBy: authResult.payload.email,
    });
    
    console.log(`✅ MongoDB: Event created successfully with ID: ${event._id}`);
    return NextResponse.json(
      { message: 'Event created successfully', event },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('❌ MongoDB: Error creating event:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

