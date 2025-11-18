'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import axios from 'axios';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout');
      router.push('/');
    } catch (error) {
      router.push('/');
    }
  };

  const isAuthPage = pathname === '/login' || pathname === '/signup';
  const isAdminPage = pathname?.startsWith('/admin');

  if (isAuthPage) {
    return null;
  }

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href={isAdminPage ? '/admin/dashboard' : '/dashboard'} className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-sky-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Campus Connect</span>
            </Link>
            {!isAdminPage && (
              <div className="hidden md:flex space-x-1">
                <Link
                  href="/dashboard"
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === '/dashboard'
                      ? 'bg-sky-100 text-sky-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/lost"
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname?.startsWith('/lost')
                      ? 'bg-sky-100 text-sky-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Lost & Found
                </Link>
                <Link
                  href="/notes"
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname?.startsWith('/notes')
                      ? 'bg-sky-100 text-sky-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Notes
                </Link>
                <Link
                  href="/events"
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === '/events'
                      ? 'bg-sky-100 text-sky-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Events
                </Link>
              </div>
            )}
            {isAdminPage && (
              <div className="flex space-x-4">
                <Link
                  href="/admin/dashboard"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === '/admin/dashboard'
                      ? 'bg-sky-100 text-sky-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/admin/events/new"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === '/admin/events/new'
                      ? 'bg-sky-100 text-sky-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  New Event
                </Link>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
            >
              Home
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

