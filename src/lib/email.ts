import nodemailer from 'nodemailer';

// Gmail SMTP configuration
const SMTP_CONFIG = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: 'tjain8524@gmail.com',
    pass: 'cmyx jsas rjfi jhtn', // App password
  },
};

// Create transporter
const transporter = nodemailer.createTransport(SMTP_CONFIG);

/**
 * Send OTP email
 */
export async function sendOTPEmail(email: string, otp: string, purpose: 'login' | 'signup'): Promise<boolean> {
  try {
    const purposeText = purpose === 'login' ? 'login' : 'sign up';
    
    const mailOptions = {
      from: '"Campus Connect Hub" <tjain8524@gmail.com>',
      to: email,
      subject: `Your OTP for ${purposeText} - Campus Connect Hub`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Campus Connect Hub</h1>
          </div>
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb;">
            <h2 style="color: #111827; margin-top: 0;">Your OTP Code</h2>
            <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
              Hello!<br><br>
              You requested an OTP to ${purposeText} to your Campus Connect Hub account. 
              Please use the following code to verify your email:
            </p>
            <div style="background: white; border: 2px dashed #0ea5e9; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0;">
              <p style="font-size: 36px; font-weight: bold; color: #0ea5e9; letter-spacing: 8px; margin: 0;">
                ${otp}
              </p>
            </div>
            <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
              This code will expire in <strong>10 minutes</strong>.<br>
              If you didn't request this code, please ignore this email.
            </p>
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                © ${new Date().getFullYear()} Campus Connect Hub. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      `,
      text: `
        Campus Connect Hub - Your OTP Code
        
        Hello!
        
        You requested an OTP to ${purposeText} to your Campus Connect Hub account.
        Please use the following code to verify your email:
        
        ${otp}
        
        This code will expire in 10 minutes.
        If you didn't request this code, please ignore this email.
        
        © ${new Date().getFullYear()} Campus Connect Hub. All rights reserved.
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ OTP email sent to ${email}:`, info.messageId);
    return true;
  } catch (error: any) {
    console.error('❌ Error sending OTP email:', error.message);
    return false;
  }
}

/**
 * Verify email transporter connection
 */
export async function verifyEmailConnection(): Promise<boolean> {
  try {
    await transporter.verify();
    console.log('✅ Email server is ready to send messages');
    return true;
  } catch (error: any) {
    console.error('❌ Email server connection failed:', error.message);
    return false;
  }
}

