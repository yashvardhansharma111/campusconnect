# Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Environment Variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/campusconnect
   JWT_SECRET=your-secret-key-change-in-production
   ADMIN_JWT_SECRET=admin-secret-key-change-in-production
   UPLOADTHING_SECRET=your-uploadthing-secret
   UPLOADTHING_TOKEN=your-uploadthing-token
   NODE_ENV=development
   ```

3. **Set Up MongoDB**
   
   - Install MongoDB locally, or
   - Use MongoDB Atlas (cloud)
   - Update `MONGODB_URI` in `.env.local`

4. **Set Up UploadThing**
   
   - Go to [uploadthing.com](https://uploadthing.com)
   - Create an account and a new app
   - Copy your `UPLOADTHING_SECRET` and `UPLOADTHING_TOKEN`
   - Add them to your `.env.local` file

5. **Run the Development Server**
   ```bash
   npm run dev
   ```

6. **Access the Application**
   - Open [http://localhost:3000](http://localhost:3000)
   - Sign up as a student or login as admin:
     - Admin Email: `admin@campus.com`
     - Admin Password: `admin123`

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Authentication pages
│   │   ├── login/
│   │   └── signup/
│   ├── api/                  # API routes
│   │   ├── auth/             # Authentication endpoints
│   │   ├── lost/             # Lost & Found endpoints
│   │   ├── notes/            # Notes endpoints
│   │   ├── events/           # Events endpoints
│   │   ├── admin/            # Admin endpoints
│   │   └── uploadthing/      # File upload handler
│   ├── dashboard/             # Student dashboard
│   ├── lost/                 # Lost & Found pages
│   ├── notes/                # Notes pages
│   ├── events/               # Events page
│   └── admin/                # Admin pages
├── components/               # Reusable UI components
├── lib/                      # Utilities and models
│   ├── models/              # Mongoose models
│   ├── db.ts                # Database connection
│   ├── jwt.ts               # JWT utilities
│   ├── authMiddleware.ts    # Student auth middleware
│   └── adminMiddleware.ts    # Admin auth middleware
└── middleware.ts             # Route protection middleware
```

## Features

### Student Features
- Sign up and login
- Report lost items with images
- Upload and share study notes (PDFs)
- View campus events

### Admin Features
- Login with hardcoded credentials
- View dashboard statistics
- Create campus events

## API Endpoints

### Public
- `POST /api/auth/signup` - Student registration
- `POST /api/auth/login` - Login (student or admin)

### Protected (Student)
- `GET /api/lost/list` - List all lost items
- `POST /api/lost/create` - Create lost item
- `GET /api/notes/list` - List all notes
- `POST /api/notes/upload` - Upload note
- `GET /api/events/list` - List all events

### Protected (Admin)
- `GET /api/admin/stats` - Get dashboard statistics
- `POST /api/events/create` - Create event

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check your `MONGODB_URI` is correct
- For MongoDB Atlas, whitelist your IP address

### UploadThing Issues
- Verify your `UPLOADTHING_SECRET` and `UPLOADTHING_TOKEN` are correct
- Check that your UploadThing app is active

### Authentication Issues
- Clear browser cookies
- Check that JWT secrets are set in `.env.local`
- Verify tokens are being set in HttpOnly cookies

## Production Deployment

1. Set `NODE_ENV=production` in your environment
2. Use strong, unique JWT secrets
3. Use a production MongoDB instance
4. Configure UploadThing for production
5. Build the application: `npm run build`
6. Start the server: `npm start`

