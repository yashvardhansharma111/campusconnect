import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './jwt';
import { parse } from 'cookie';

export function studentAuthMiddleware(request: NextRequest) {
  const cookies = parse(request.headers.get('cookie') || '');
  const token = cookies.token;

  if (!token) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const payload = verifyToken(token, false);
    if (payload.role !== 'student') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }
    return { payload };
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid token' },
      { status: 401 }
    );
  }
}

/**
 * Flexible auth middleware that accepts both student and admin tokens
 * Useful for endpoints that should be accessible to both roles
 */
export function flexibleAuthMiddleware(request: NextRequest) {
  const cookies = parse(request.headers.get('cookie') || '');
  const studentToken = cookies.token;
  const adminToken = cookies.adminToken;

  // Try admin token first
  if (adminToken) {
    try {
      const payload = verifyToken(adminToken, true);
      if (payload.role === 'admin') {
        return { payload };
      }
    } catch (error) {
      // If admin token fails, try student token
    }
  }

  // Try student token
  if (studentToken) {
    try {
      const payload = verifyToken(studentToken, false);
      if (payload.role === 'student') {
        return { payload };
      }
    } catch (error) {
      // Token is invalid
    }
  }

  // No valid token found
  return NextResponse.json(
    { error: 'Unauthorized' },
    { status: 401 }
  );
}

