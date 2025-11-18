// Edge-compatible JWT utilities for middleware
import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'admin-secret-key-change-in-production';

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'student' | 'admin';
}

// Get secret key for jose
function getSecretKey(isAdmin: boolean = false): Uint8Array {
  const secret = isAdmin ? ADMIN_JWT_SECRET : JWT_SECRET;
  return new TextEncoder().encode(secret);
}

export async function verifyTokenEdge(token: string, isAdmin: boolean = false): Promise<TokenPayload> {
  try {
    const secret = isAdmin ? ADMIN_JWT_SECRET : JWT_SECRET;
    const secretKey = new TextEncoder().encode(secret);
    
    // Verify token with HS256 algorithm (same as jsonwebtoken default)
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ['HS256'],
    });
    
    const decoded = {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as 'student' | 'admin',
    };
    
    console.log('✅ JWT Edge: Token verified successfully, role:', decoded.role);
    return decoded;
  } catch (error: any) {
    console.error('❌ JWT Edge: Token verification failed:', error.message);
    console.error('❌ JWT Edge: Token (first 20 chars):', token?.substring(0, 20));
    console.error('❌ JWT Edge: Using secret:', isAdmin ? 'ADMIN' : 'STUDENT');
    throw new Error(`Invalid token: ${error.message}`);
  }
}

