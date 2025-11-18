'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Card from '@/components/Card';
import Input from '@/components/Input';
import Button from '@/components/Button';
import { UploadButton } from '@/lib/uploadthing';
import axios from 'axios';

export default function NewLostItemPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.description) {
      setError('Title and description are required');
      return;
    }

    setIsLoading(true);

    try {
      await axios.post('/api/lost/create', formData);
      router.push('/lost');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create lost item');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Report Lost Item</h1>
        
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Input
              label="Item Title"
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Black Backpack"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-colors"
                rows={4}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the item, where you lost it, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Item Image <span className="text-gray-500 font-normal">(Optional)</span>
              </label>
              {formData.imageUrl ? (
                <div className="space-y-3">
                  <div className="relative w-full h-64 rounded-lg border-2 border-gray-300 overflow-hidden bg-gray-100">
                    <img
                      src={formData.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        console.error('Image failed to load:', formData.imageUrl);
                        setError('Failed to load image preview');
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600">Image uploaded successfully</p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setFormData({ ...formData, imageUrl: '' })}
                    >
                      Change Image
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 hover:border-sky-400 transition-colors">
                  <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <p className="text-sm text-gray-600 mb-4">Upload an image (Max 4MB)</p>
                    <div className="flex flex-col items-center gap-3" style={{ minHeight: '40px' }}>
                      <div style={{ display: 'inline-block', visibility: 'visible' }}>
                        <UploadButton
                          endpoint="imageUploader"
                          onUploadBegin={() => {
                            setIsUploading(true);
                            setError('');
                          }}
                          onClientUploadComplete={(res) => {
                            setIsUploading(false);
                            if (res && res[0]) {
                              // Try multiple possible URL properties
                              const fileUrl = res[0].url || (res[0] as any).ufsUrl || (res[0] as any).serverData?.url;
                              if (fileUrl) {
                                console.log('✅ Upload complete, setting image URL:', fileUrl);
                                setFormData({ ...formData, imageUrl: fileUrl });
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
                            setIsUploading(false);
                            console.error('❌ Upload error:', error);
                            setError('Upload failed: ' + error.message);
                          }}
                          onUploadProgress={(progress) => {
                            console.log('📤 Upload progress:', progress, '%');
                          }}
                        />
                      </div>
                      {isUploading && (
                        <p className="text-sm text-sky-600 animate-pulse">Uploading image...</p>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setFormData({ ...formData, imageUrl: '' });
                          setError('');
                        }}
                        className="text-sm"
                      >
                        Skip Image
                      </Button>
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
                Submit
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

