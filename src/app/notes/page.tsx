'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Link from 'next/link';

interface Note {
  _id: string;
  title: string;
  subject: string;
  fileUrl: string;
  uploadedBy: {
    name: string;
    email: string;
  };
  createdAt: string;
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const response = await fetch('/api/notes/list');
      if (response.ok) {
        const data = await response.json();
        setNotes(data.notes || []);
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Shared Notes</h1>
          <Link href="/notes/upload">
            <Button>Upload Note</Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading...</p>
          </div>
        ) : notes.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">No notes shared yet</p>
              <Link href="/notes/upload">
                <Button>Upload Your First Note</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map((note) => (
              <Card key={note._id}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">{note.title}</h3>
                    <p className="text-sm text-sky-600 font-medium">{note.subject}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>By {note.uploadedBy?.name || 'Unknown'}</span>
                  <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                </div>
                <a
                  href={note.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors text-center text-sm font-medium"
                >
                  Download PDF
                </a>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

