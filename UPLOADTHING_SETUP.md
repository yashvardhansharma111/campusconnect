# UploadThing Setup Guide

## Environment Variables

UploadThing requires two environment variables in your `.env.local` file:

```env
UPLOADTHING_SECRET=sk_live_...  # Your UploadThing secret key
UPLOADTHING_TOKEN=...            # Your UploadThing token (also called App ID)
```

## Getting Your Credentials

1. Go to [uploadthing.com](https://uploadthing.com) and sign up/login
2. Create a new app or select an existing one
3. Go to your app's settings/dashboard
4. Copy the following:
   - **Secret Key** (`UPLOADTHING_SECRET`): Usually starts with `sk_live_` or `sk_test_`
   - **Token/App ID** (`UPLOADTHING_TOKEN`): Your app identifier

## App Router Configuration

This project uses **Next.js App Router**. The UploadThing setup is configured at:

- **File Router**: `src/app/api/uploadthing/core.ts`
- **API Route**: `src/app/api/uploadthing/route.ts`
- **Client Components**: `src/lib/uploadthing.ts`

## Available Endpoints

1. **imageUploader**: For uploading images (max 4MB)
   - Used in: Lost & Found item creation
   
2. **pdfUploader**: For uploading PDF files (max 16MB)
   - Used in: Notes upload

## Testing the Upload

1. Make sure your `.env.local` has both `UPLOADTHING_SECRET` and `UPLOADTHING_TOKEN`
2. Restart your development server after adding environment variables
3. Try uploading a file from:
   - `/lost/new` - for images
   - `/notes/upload` - for PDFs

## Troubleshooting

### Upload Not Working?

1. **Check Environment Variables**
   ```bash
   # Make sure these are set in .env.local
   echo $UPLOADTHING_SECRET
   echo $UPLOADTHING_TOKEN
   ```

2. **Restart Dev Server**
   - Environment variables are loaded at startup
   - Restart: `npm run dev`

3. **Check Browser Console**
   - Look for any error messages
   - Check Network tab for failed requests

4. **Check Server Logs**
   - Look for UploadThing-related errors in terminal

5. **Verify API Route**
   - Visit: `http://localhost:3000/api/uploadthing`
   - Should return a response (not 404)

### Common Issues

- **"Missing UPLOADTHING_SECRET"**: Add it to `.env.local` and restart server
- **"Invalid token"**: Double-check your `UPLOADTHING_TOKEN` value
- **CORS errors**: UploadThing handles CORS automatically, but check if middleware is blocking requests
- **404 on /api/uploadthing**: Make sure the route file exists at `src/app/api/uploadthing/route.ts`

## File Size Limits

- Images: 4MB max
- PDFs: 16MB max

To change limits, edit `src/app/api/uploadthing/core.ts`

