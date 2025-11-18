import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './jwt';
import { parse } from 'cookie';

export function adminAuthMiddleware(request: NextRequest) {
  const cookies = parse(request.headers.get('cookie') || '');
  const token = cookies.adminToken;

  if (!token) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const payload = verifyToken(token, true);
    if (payload.role !== 'admin') {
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

