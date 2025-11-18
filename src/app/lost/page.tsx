'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Link from 'next/link';
import axios from 'axios';

interface LostItem {
  _id: string;
  title: string;
  description: string;
  imageUrl?: string;
  postedBy: {
    name: string;
    email: string;
  };
  isFound?: boolean;
  foundByName?: string;
  foundByEmail?: string;
  foundByMessage?: string;
  foundAt?: string;
  createdAt: string;
}

export default function LostPage() {
  const [items, setItems] = useState<LostItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [claimingItemId, setClaimingItemId] = useState<string | null>(null);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimForm, setClaimForm] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [claimError, setClaimError] = useState('');
  const hasFetched = useRef(false);

  useEffect(() => {
    // Prevent double fetching in React Strict Mode
    if (hasFetched.current) return;
    hasFetched.current = true;
    
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await fetch('/api/lost/list');
      if (response.ok) {
        const data = await response.json();
        // Ensure unique items by _id to prevent duplicate key warnings
        // Use a more robust deduplication method
        const itemsMap = new Map<string, LostItem>();
        (data.items || []).forEach((item: LostItem) => {
          if (item._id && !itemsMap.has(item._id)) {
            itemsMap.set(item._id, item);
          }
        });
        const uniqueItems = Array.from(itemsMap.values());
        console.log(`📦 Loaded ${uniqueItems.length} unique items (from ${(data.items || []).length} total)`);
        setItems(uniqueItems);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error fetching items:', errorData.error || 'Unknown error');
      }
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Memoize unique items to prevent re-renders with duplicates
  const uniqueItems = useMemo(() => {
    const itemsMap = new Map<string, LostItem>();
    items.forEach((item) => {
      if (item._id && !itemsMap.has(item._id)) {
        itemsMap.set(item._id, item);
      }
    });
    return Array.from(itemsMap.values());
  }, [items]);

  const handleClaimClick = (itemId: string) => {
    setClaimingItemId(itemId);
    setShowClaimModal(true);
    setClaimForm({ name: '', email: '', message: '' });
    setClaimError('');
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError('');

    if (!claimForm.name || !claimForm.email) {
      setClaimError('Name and email are required');
      return;
    }

    if (!claimingItemId) return;

    try {
      await axios.post('/api/lost/claim', {
        itemId: claimingItemId,
        ...claimForm,
      });
      
      // Refresh items to show updated status
      await fetchItems();
      setShowClaimModal(false);
      setClaimingItemId(null);
      alert('Thank you! The item owner has been notified.');
    } catch (err: any) {
      setClaimError(err.response?.data?.error || 'Failed to claim item');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Lost & Found</h1>
          <Link href="/lost/new">
            <Button>Report Lost Item</Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading...</p>
          </div>
        ) : uniqueItems.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">No lost items found</p>
              <Link href="/lost/new">
                <Button>Report Your First Item</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {uniqueItems.map((item) => (
              <Card key={`lost-item-${item._id}`}>
                {item.imageUrl ? (
                  <div className="relative w-full h-48 mb-4 rounded-lg overflow-hidden bg-gray-200">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Hide image if it fails to load
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                ) : (
                  <div className="relative w-full h-48 mb-4 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                    <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-xl font-semibold text-gray-900 flex-1">{item.title}</h3>
                  {item.isFound && (
                    <span className="ml-2 px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                      Found
                    </span>
                  )}
                </div>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{item.description}</p>
                {item.isFound && item.foundByName && (
                  <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800">
                      <strong>Found by:</strong> {item.foundByName}
                    </p>
                    {item.foundByMessage && (
                      <p className="text-xs text-green-700 mt-1">{item.foundByMessage}</p>
                    )}
                    <p className="text-xs text-green-600 mt-1">
                      {item.foundAt ? new Date(item.foundAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center justify-between text-xs text-gray-500 flex-1">
                    <span>Posted by {item.postedBy?.name || 'Unknown'}</span>
                    <span className="ml-4">{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                {!item.isFound && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => handleClaimClick(item._id)}
                      className="w-full"
                    >
                      I Found This Item
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Claim Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">I Found This Item</h2>
            <p className="text-gray-600 text-sm mb-6">
              Please provide your contact information so the owner can reach you.
            </p>
            
            <form onSubmit={handleClaimSubmit} className="space-y-4">
              {claimError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {claimError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={claimForm.name}
                  onChange={(e) => setClaimForm({ ...claimForm, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Your Email *
                </label>
                <input
                  type="email"
                  required
                  value={claimForm.email}
                  onChange={(e) => setClaimForm({ ...claimForm, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  placeholder="your.email@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message (Optional)
                </label>
                <textarea
                  value={claimForm.message}
                  onChange={(e) => setClaimForm({ ...claimForm, message: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  rows={3}
                  placeholder="Add any additional details about where/how you found it..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowClaimModal(false);
                    setClaimingItemId(null);
                    setClaimError('');
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Submit
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}

