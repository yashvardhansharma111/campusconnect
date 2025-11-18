import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import LostItem from '@/lib/models/LostItem';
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
    // The import statement at the top should handle this, but we ensure it's loaded
    if (!mongoose.models.User) {
      // Force model registration by accessing it
      const _ = User;
      console.log('⚠️ User model was not registered, forcing registration...');
    }

    console.log('📦 MongoDB: Fetching lost items from database...');
    const items = await LostItem.find()
      .populate({
        path: 'postedBy',
        select: 'name email',
        model: 'User', // Explicitly specify the model
      })
      .sort({ createdAt: -1 })
      .lean(); // Use lean() for better performance and to avoid Mongoose document issues
    
    // Convert to plain objects and handle missing user references
    const itemsWithUsers = items.map((item: any) => ({
      ...item,
      _id: item._id.toString(),
      postedBy: item.postedBy || { name: 'Unknown', email: '' },
      isFound: item.isFound || false,
      foundByName: item.foundByName || null,
      foundByEmail: item.foundByEmail || null,
      foundByMessage: item.foundByMessage || null,
      foundAt: item.foundAt?.toISOString() || null,
      createdAt: item.createdAt?.toISOString() || new Date().toISOString(),
    }));
    
    console.log(`✅ MongoDB: Found ${itemsWithUsers.length} lost items in database`);
    return NextResponse.json({ items: itemsWithUsers }, { status: 200 });
  } catch (error: any) {
    console.error('❌ MongoDB: Error fetching lost items:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

