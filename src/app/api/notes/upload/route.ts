import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Note from '@/lib/models/Note';
import { studentAuthMiddleware } from '@/lib/authMiddleware';

export async function POST(request: NextRequest) {
  try {
    const authResult = studentAuthMiddleware(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    await connectDB();

    const { title, subject, fileUrl } = await request.json();

    if (!title || !subject || !fileUrl) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    console.log('📚 MongoDB: Creating new note in database...');
    const note = await Note.create({
      title,
      subject,
      fileUrl,
      uploadedBy: authResult.payload.userId,
    });
    
    console.log(`✅ MongoDB: Note created successfully with ID: ${note._id}`);
    return NextResponse.json(
      { message: 'Note uploaded successfully', note },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('❌ MongoDB: Error uploading note:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

