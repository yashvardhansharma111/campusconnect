'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Card from '@/components/Card';
import Link from 'next/link';
import axios from 'axios';

interface RecentItem {
  _id: string;
  title: string;
  createdAt: string;
  type: 'lost' | 'note' | 'event';
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState({
    lostItems: 0,
    notes: 0,
    events: 0,
  });
  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Initialize stats to 0
      setStats({
        lostItems: 0,
        notes: 0,
        events: 0,
      });
      setRecentItems([]);

      const [lostRes, notesRes, eventsRes] = await Promise.allSettled([
        axios.get('/api/lost/list'),
        axios.get('/api/notes/list'),
        axios.get('/api/events/list'),
      ]);

      // Handle lost items
      if (lostRes.status === 'fulfilled' && lostRes.value.status === 200) {
        const lostData = lostRes.value.data;
        const lostCount = lostData.items?.length || 0;
        setStats((prev) => ({ ...prev, lostItems: lostCount }));
        
        // Get recent lost items
        if (lostData.items && lostData.items.length > 0) {
          const recentLost = lostData.items.slice(0, 3).map((item: any) => ({
            _id: item._id,
            title: item.title,
            createdAt: item.createdAt,
            type: 'lost' as const,
          }));
          setRecentItems((prev) => [...prev, ...recentLost]);
        }
      } else {
        console.log('Lost items: No data or error');
      }
      
      // Handle notes
      if (notesRes.status === 'fulfilled' && notesRes.value.status === 200) {
        const notesData = notesRes.value.data;
        const notesCount = notesData.notes?.length || 0;
        setStats((prev) => ({ ...prev, notes: notesCount }));
        
        // Get recent notes
        if (notesData.notes && notesData.notes.length > 0) {
          const recentNotes = notesData.notes.slice(0, 3).map((note: any) => ({
            _id: note._id,
            title: note.title,
            createdAt: note.createdAt,
            type: 'note' as const,
          }));
          setRecentItems((prev) => [...prev, ...recentNotes]);
        }
      } else {
        console.log('Notes: No data or error');
      }
      
      // Handle events
      if (eventsRes.status === 'fulfilled' && eventsRes.value.status === 200) {
        const eventsData = eventsRes.value.data;
        const eventsCount = eventsData.events?.length || 0;
        setStats((prev) => ({ ...prev, events: eventsCount }));
        
        // Get recent events
        if (eventsData.events && eventsData.events.length > 0) {
          const recentEvents = eventsData.events.slice(0, 3).map((event: any) => ({
            _id: event._id,
            title: event.title,
            createdAt: event.createdAt,
            type: 'event' as const,
          }));
          setRecentItems((prev) => [...prev, ...recentEvents]);
        }
      } else {
        console.log('Events: No data or error');
      }

      // Deduplicate, sort by date and get top 5
      setRecentItems((items) => {
        // Deduplicate by _id first
        const itemsMap = new Map<string, RecentItem>();
        items.forEach((item) => {
          if (item._id && !itemsMap.has(item._id)) {
            itemsMap.set(item._id, item);
          }
        });
        const uniqueItems = Array.from(itemsMap.values());
        // Sort by date and get top 5
        return uniqueItems
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5);
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Ensure stats are set to 0 even on error
      setStats({
        lostItems: 0,
        notes: 0,
        events: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Deduplicate recentItems by _id to prevent duplicate key warnings
  const uniqueRecentItems = useMemo(() => {
    const itemsMap = new Map<string, RecentItem>();
    recentItems.forEach((item) => {
      if (item._id && !itemsMap.has(item._id)) {
        itemsMap.set(item._id, item);
      }
    });
    return Array.from(itemsMap.values());
  }, [recentItems]);

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'lost': return 'Lost Item';
      case 'note': return 'Note';
      case 'event': return 'Event';
      default: return 'Item';
    }
  };

  const getTypeLink = (item: RecentItem) => {
    switch (item.type) {
      case 'lost': return `/lost`;
      case 'note': return `/notes`;
      case 'event': return `/events`;
      default: return '#';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome Back!</h1>
          <p className="text-lg text-gray-600">Here's what's happening on campus today</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Lost Items</p>
                <p className="text-4xl font-bold text-gray-900">{isLoading ? '...' : stats.lostItems}</p>
                <p className="text-xs text-gray-500 mt-1">Items reported</p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-sky-100 to-sky-200 rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <Link href="/lost" className="mt-4 text-sky-600 hover:text-sky-700 text-sm font-medium inline-flex items-center">
              View all <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Shared Notes</p>
                <p className="text-4xl font-bold text-gray-900">{isLoading ? '...' : stats.notes}</p>
                <p className="text-xs text-gray-500 mt-1">Notes available</p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-sky-100 to-sky-200 rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <Link href="/notes" className="mt-4 text-sky-600 hover:text-sky-700 text-sm font-medium inline-flex items-center">
              View all <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Upcoming Events</p>
                <p className="text-4xl font-bold text-gray-900">{isLoading ? '...' : stats.events}</p>
                <p className="text-xs text-gray-500 mt-1">Events scheduled</p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-sky-100 to-sky-200 rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <Link href="/events" className="mt-4 text-sky-600 hover:text-sky-700 text-sm font-medium inline-flex items-center">
              View all <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <Card>
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link
                  href="/lost/new"
                  className="group p-6 border-2 border-gray-200 rounded-lg hover:border-sky-500 hover:bg-sky-50 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-sky-100 rounded-lg flex items-center justify-center group-hover:bg-sky-500 transition-colors">
                      <svg className="w-6 h-6 text-sky-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-sky-600">Report Lost Item</h3>
                      <p className="text-sm text-gray-600">Found something? Report it</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/notes/upload"
                  className="group p-6 border-2 border-gray-200 rounded-lg hover:border-sky-500 hover:bg-sky-50 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-sky-100 rounded-lg flex items-center justify-center group-hover:bg-sky-500 transition-colors">
                      <svg className="w-6 h-6 text-sky-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-sky-600">Upload Note</h3>
                      <p className="text-sm text-gray-600">Share your study notes</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/lost"
                  className="group p-6 border-2 border-gray-200 rounded-lg hover:border-sky-500 hover:bg-sky-50 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-sky-100 rounded-lg flex items-center justify-center group-hover:bg-sky-500 transition-colors">
                      <svg className="w-6 h-6 text-sky-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-sky-600">Browse Lost Items</h3>
                      <p className="text-sm text-gray-600">Search for lost items</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/notes"
                  className="group p-6 border-2 border-gray-200 rounded-lg hover:border-sky-500 hover:bg-sky-50 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-sky-100 rounded-lg flex items-center justify-center group-hover:bg-sky-500 transition-colors">
                      <svg className="w-6 h-6 text-sky-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-sky-600">Browse Notes</h3>
                      <p className="text-sm text-gray-600">Access study materials</p>
                    </div>
                  </div>
                </Link>
              </div>
            </Card>
          </div>

          {/* Recent Activity */}
          <div>
            <Card>
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : uniqueRecentItems.length > 0 ? (
                <div className="space-y-4">
                  {uniqueRecentItems.map((item) => (
                    <Link
                      key={`recent-${item.type}-${item._id}`}
                      href={getTypeLink(item)}
                      className="block p-4 border border-gray-200 rounded-lg hover:border-sky-500 hover:bg-sky-50 transition-all"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-xs font-medium text-sky-600 bg-sky-100 px-2 py-1 rounded">
                              {getTypeLabel(item.type)}
                            </span>
                          </div>
                          <h3 className="font-medium text-gray-900 mb-1 line-clamp-1">{item.title}</h3>
                          <p className="text-xs text-gray-500">
                            {new Date(item.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-gray-600 text-sm">No recent activity</p>
                  <p className="text-gray-500 text-xs mt-1">Start exploring to see activity here</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
