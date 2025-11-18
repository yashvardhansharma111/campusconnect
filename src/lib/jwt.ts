import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'admin-secret-key-change-in-production';

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'student' | 'admin';
}

export function generateToken(payload: TokenPayload, isAdmin: boolean = false): string {
  const secret = isAdmin ? ADMIN_JWT_SECRET : JWT_SECRET;
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

export function verifyToken(token: string, isAdmin: boolean = false): TokenPayload {
  const secret = isAdmin ? ADMIN_JWT_SECRET : JWT_SECRET;
  try {
    const decoded = jwt.verify(token, secret) as TokenPayload;
    console.log('✅ JWT: Token verified successfully, role:', decoded.role);
    return decoded;
  } catch (error: any) {
    console.error('❌ JWT: Token verification failed:', error.message);
    console.error('❌ JWT: Token (first 20 chars):', token?.substring(0, 20));
    console.error('❌ JWT: Using secret:', isAdmin ? 'ADMIN' : 'STUDENT');
    throw new Error(`Invalid token: ${error.message}`);
  }
}

