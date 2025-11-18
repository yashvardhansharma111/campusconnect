import NodeCache from 'node-cache';

// Create a cache instance with 10 minute TTL (OTP expires in 10 minutes)
const otpCache = new NodeCache({ stdTTL: 600, checkperiod: 60 });

export interface OTPData {
  email: string;
  otp: string;
  purpose: 'login' | 'signup';
  createdAt: number;
}

/**
 * Generate a 6-digit OTP
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Store OTP in cache
 */
export function storeOTP(email: string, otp: string, purpose: 'login' | 'signup'): void {
  const key = `${email}:${purpose}`;
  const data: OTPData = {
    email,
    otp,
    purpose,
    createdAt: Date.now(),
  };
  otpCache.set(key, data);
  console.log(`✅ OTP stored for ${email} (${purpose})`);
}

/**
 * Verify OTP from cache (without deleting)
 */
export function checkOTP(email: string, otp: string, purpose: 'login' | 'signup'): boolean {
  const key = `${email}:${purpose}`;
  const data = otpCache.get<OTPData>(key);
  
  if (!data) {
    console.log(`❌ No OTP found for ${email} (${purpose})`);
    return false;
  }
  
  if (data.otp !== otp) {
    console.log(`❌ Invalid OTP for ${email} (${purpose})`);
    return false;
  }
  
  console.log(`✅ OTP check passed for ${email} (${purpose})`);
  return true;
}

/**
 * Verify OTP from cache and delete it (one-time use)
 */
export function verifyOTP(email: string, otp: string, purpose: 'login' | 'signup'): boolean {
  const key = `${email}:${purpose}`;
  const data = otpCache.get<OTPData>(key);
  
  if (!data) {
    console.log(`❌ No OTP found for ${email} (${purpose})`);
    return false;
  }
  
  if (data.otp !== otp) {
    console.log(`❌ Invalid OTP for ${email} (${purpose})`);
    return false;
  }
  
  // OTP is valid, remove it from cache (one-time use)
  otpCache.del(key);
  console.log(`✅ OTP verified and deleted for ${email} (${purpose})`);
  return true;
}

/**
 * Get OTP data (for debugging)
 */
export function getOTP(email: string, purpose: 'login' | 'signup'): OTPData | undefined {
  const key = `${email}:${purpose}`;
  return otpCache.get<OTPData>(key);
}

/**
 * Delete OTP from cache
 */
export function deleteOTP(email: string, purpose: 'login' | 'signup'): void {
  const key = `${email}:${purpose}`;
  otpCache.del(key);
}

