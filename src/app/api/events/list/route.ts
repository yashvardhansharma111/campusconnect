import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Event from '@/lib/models/Event';
import { flexibleAuthMiddleware } from '@/lib/authMiddleware';

export async function GET(request: NextRequest) {
  try {
    const authResult = flexibleAuthMiddleware(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    await connectDB();

    console.log('📅 MongoDB: Fetching events from database...');
    const events = await Event.find()
      .sort({ date: 1 });
    
    console.log(`✅ MongoDB: Found ${events.length} events in database`);
    return NextResponse.json({ events }, { status: 200 });
  } catch (error: any) {
    console.error('❌ MongoDB: Error fetching events:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

