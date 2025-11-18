'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Card from '@/components/Card';
import Input from '@/components/Input';
import Button from '@/components/Button';
import { UploadButton } from '@/lib/uploadthing';
import axios from 'axios';

export default function UploadNotePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    fileUrl: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.subject || !formData.fileUrl) {
      setError('All fields are required');
      return;
    }

    setIsLoading(true);

    try {
      await axios.post('/api/notes/upload', formData);
      router.push('/notes');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to upload note');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Upload Note</h1>
        
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Input
              label="Note Title"
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Calculus Chapter 5 Notes"
            />

            <Input
              label="Subject"
              type="text"
              required
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="e.g., Mathematics"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                PDF File
              </label>
              {formData.fileUrl ? (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 p-4 bg-gray-50 rounded-lg border border-gray-300">
                    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm text-gray-700">PDF uploaded</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFormData({ ...formData, fileUrl: '' })}
                  >
                    Change File
                  </Button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 hover:border-sky-400 transition-colors">
                  <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm text-gray-600 mb-4">Upload a PDF file (Max 16MB)</p>
                    <div className="flex justify-center" style={{ minHeight: '40px' }}>
                      <div style={{ display: 'inline-block', visibility: 'visible' }}>
                        <UploadButton
                          endpoint="pdfUploader"
                          onClientUploadComplete={(res) => {
                            if (res && res[0]) {
                              // Try multiple possible URL properties
                              const fileUrl = res[0].url || (res[0] as any).ufsUrl || (res[0] as any).serverData?.url;
                              if (fileUrl) {
                                console.log('✅ Upload complete, setting PDF URL:', fileUrl);
                                setFormData({ ...formData, fileUrl: fileUrl });
                              } else {
                                console.error('❌ No URL found in upload response:', res[0]);
                                setError('Upload completed but URL not found. Please try again.');
                              }
                            } else {
                              console.error('❌ Invalid upload response:', res);
                              setError('Upload completed but response was invalid. Please try again.');
                            }
                          }}
                          onUploadError={(error: Error) => {
                            console.error('❌ Upload error:', error);
                            setError('Upload failed: ' + error.message);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isLoading} className="flex-1">
                Upload
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

