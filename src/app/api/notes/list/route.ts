import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Note from '@/lib/models/Note';
import User from '@/lib/models/User'; // Import User model to ensure it's registered
import { flexibleAuthMiddleware } from '@/lib/authMiddleware';

export async function GET(request: NextRequest) {
  try {
    const authResult = flexibleAuthMiddleware(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    await connectDB();

    // Ensure User model is registered - import it explicitly
    if (!mongoose.models.User) {
      // Force model registration by accessing it
      const _ = User;
      console.log('⚠️ User model was not registered, forcing registration...');
    }

    console.log('📚 MongoDB: Fetching notes from database...');
    const notes = await Note.find()
      .populate({
        path: 'uploadedBy',
        select: 'name email',
        model: 'User', // Explicitly specify the model
      })
      .sort({ createdAt: -1 })
      .lean(); // Use lean() for better performance
    
    // Convert to plain objects and handle missing user references
    const notesWithUsers = notes.map((note: any) => ({
      ...note,
      _id: note._id.toString(),
      uploadedBy: note.uploadedBy || { name: 'Unknown', email: '' },
      createdAt: note.createdAt?.toISOString() || new Date().toISOString(),
    }));
    
    console.log(`✅ MongoDB: Found ${notesWithUsers.length} notes in database`);
    return NextResponse.json({ notes: notesWithUsers }, { status: 200 });
  } catch (error: any) {
    console.error('❌ MongoDB: Error fetching notes:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

