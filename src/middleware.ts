import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyTokenEdge } from './lib/jwt-edge';

const publicRoutes = ['/login', '/signup', '/'];
const adminRoutes = ['/admin'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Check if it's an admin route
  if (pathname.startsWith('/admin')) {
    const token = request.cookies.get('adminToken')?.value;

    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      const payload = await verifyTokenEdge(token, true);
      if (payload.role !== 'admin') {
        return NextResponse.redirect(new URL('/login', request.url));
      }
      return NextResponse.next();
    } catch (error) {
      console.log('❌ Middleware: Admin token verification failed:', error);
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Check student routes
  const token = request.cookies.get('token')?.value;

  if (!token) {
    console.log('❌ Middleware: No token found in cookies for path:', pathname);
    console.log('❌ Middleware: Available cookies:', Array.from(request.cookies.getAll()).map(c => c.name));
    return NextResponse.redirect(new URL('/login', request.url));
  }

  console.log('🔍 Middleware: Token found, length:', token.length);
  
  try {
    const payload = await verifyTokenEdge(token, false);
    if (payload.role !== 'student') {
      console.log('❌ Middleware: Invalid role in token:', payload.role);
      return NextResponse.redirect(new URL('/login', request.url));
    }
    console.log('✅ Middleware: Token verified successfully, allowing access to:', pathname);
    return NextResponse.next();
  } catch (error: any) {
    console.log('❌ Middleware: Token verification failed for path:', pathname);
    console.log('❌ Middleware: Error details:', error?.message || error);
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

