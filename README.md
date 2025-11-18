# Campus Connect Hub

A full-stack Next.js 14 application for campus community features including Lost & Found, Notes Sharing, and Events management.

## Features

- 🔐 **Authentication**: JWT-based authentication for students and admins
- 📦 **Lost & Found**: Report and browse lost items with image uploads
- 📚 **Notes Sharing**: Upload and share study notes (PDFs)
- 📅 **Events**: Admin-managed campus events
- 🎨 **Modern UI**: Clean, minimalistic design with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT tokens stored in HttpOnly cookies
- **File Uploads**: UploadThing
- **Password Hashing**: bcryptjs

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB (local or cloud instance)
- UploadThing account (for file uploads)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd CampusConnect
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
- `MONGODB_URI`: Your MongoDB connection string
- `JWT_SECRET`: Secret key for student JWT tokens
- `ADMIN_JWT_SECRET`: Secret key for admin JWT tokens
- `UPLOADTHING_SECRET`: Your UploadThing secret
- `UPLOADTHING_TOKEN`: Your UploadThing token

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Admin Credentials

- **Email**: `admin@campus.com`
- **Password**: `admin123`

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── signup/
│   ├── api/
│   │   ├── auth/
│   │   ├── lost/
│   │   ├── notes/
│   │   ├── events/
│   │   ├── admin/
│   │   └── uploadthing/
│   ├── dashboard/
│   ├── lost/
│   ├── notes/
│   ├── events/
│   └── admin/
├── components/
│   ├── Navbar.tsx
│   ├── Input.tsx
│   ├── Button.tsx
│   └── Card.tsx
├── lib/
│   ├── db.ts
│   ├── jwt.ts
│   ├── authMiddleware.ts
│   ├── adminMiddleware.ts
│   ├── uploadthing.ts
│   └── models/
└── middleware.ts
```

## API Routes

### Authentication
- `POST /api/auth/signup` - Student registration
- `POST /api/auth/login` - Student/Admin login
- `POST /api/auth/logout` - Logout

### Lost & Found
- `GET /api/lost/list` - Get all lost items
- `POST /api/lost/create` - Create a lost item

### Notes
- `GET /api/notes/list` - Get all notes
- `POST /api/notes/upload` - Upload a note

### Events
- `GET /api/events/list` - Get all events
- `POST /api/events/create` - Create an event (Admin only)

### Admin
- `GET /api/admin/stats` - Get dashboard statistics (Admin only)

## Development

### Build for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## License

MIT
