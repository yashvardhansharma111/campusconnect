import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import LostItem from '@/lib/models/LostItem';
import User from '@/lib/models/User';
import { studentAuthMiddleware } from '@/lib/authMiddleware';

export async function POST(request: NextRequest) {
  try {
    const authResult = studentAuthMiddleware(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    await connectDB();

    // Ensure User model is registered
    if (!mongoose.models.User) {
      const _ = User;
    }

    const { itemId, name, email, message } = await request.json();

    if (!itemId) {
      return NextResponse.json(
        { error: 'Item ID is required' },
        { status: 400 }
      );
    }

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      );
    }

    // Find the lost item
    const lostItem = await LostItem.findById(itemId);
    if (!lostItem) {
      return NextResponse.json(
        { error: 'Lost item not found' },
        { status: 404 }
      );
    }

    // Check if already found
    if (lostItem.isFound) {
      return NextResponse.json(
        { error: 'This item has already been found' },
        { status: 400 }
      );
    }

    // Check if user is trying to claim their own item
    if (lostItem.postedBy.toString() === authResult.payload.userId) {
      return NextResponse.json(
        { error: 'You cannot claim your own lost item' },
        { status: 400 }
      );
    }

    // Update the item as found
    lostItem.isFound = true;
    lostItem.foundBy = authResult.payload.userId;
    lostItem.foundByName = name;
    lostItem.foundByEmail = email;
    lostItem.foundByMessage = message || '';
    lostItem.foundAt = new Date();

    await lostItem.save();

    console.log(`✅ MongoDB: Item ${itemId} marked as found by ${name}`);

    return NextResponse.json(
      { 
        message: 'Item marked as found successfully',
        item: lostItem 
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('❌ MongoDB: Error claiming item:', error.message);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

