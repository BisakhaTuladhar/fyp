'use client';
import { useState, useEffect } from 'react';
import ContentModerationCard from '../../../../components/admin/ContentModerationCard';
import { useToast } from '../../../../context/ToastContext';

export default function AdminContentPage() {
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState('reported');
  const toast = useToast();

  useEffect(() => {
    // Mocking moderation queue natively
    setTimeout(() => {
      setItems([
        {
          _id: 'c1',
          author: { name: 'Spammer' },
          title: 'Buy Cheap Tickets Now!',
          content: 'Click here for the best illegal flight deals 100% real.',
          createdAt: new Date().toISOString(),
          type: 'reported',
          reports: [{ reason: 'Spam / Phishing' }, { reason: 'Unauthorized Advertising' }]
        },
        {
          _id: 'c2',
          author: { name: 'Traveler Joe' },
          title: 'My review of Everest Base Camp',
          content: 'The guide was late and very rude throughout the entire trip. I demand a refund.',
          createdAt: new Date().toISOString(),
          type: 'pending'
        }
      ]);
    }, 400);
  }, []);

  const handleApprove = (id) => {
    setItems(prev => prev.filter(i => i._id !== id));
    toast.success('Content approved and restored globally.');
  };

  const handleRemove = (id, reason) => {
     setItems(prev => prev.filter(i => i._id !== id));
     toast.success(`Content deleted. Author notified: ${reason}`);
  };

  const filteredItems = items.filter(item => item.type === activeTab);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Content Moderation Queue</h1>
        <p className="text-gray-500 mt-1 dark:text-gray-400">Review reported items and pending flags conforming to community standards.</p>
      </div>

      <div className="border-b border-gray-200 bg-white dark:bg-gray-800 rounded-t-xl px-4">
        <nav className="-mb-px flex space-x-8">
          {['reported', 'pending'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors
                ${activeTab === tab ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
              `}
            >
              {tab === 'reported' ? 'Flagged by Users' : 'Pending Manual Review'} ( {items.filter(a => a.type === tab).length} )
            </button>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pt-2">
        {filteredItems.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50">
            Queue is empty. Great job!
          </div>
        ) : (
          filteredItems.map(item => (
            <ContentModerationCard 
              key={item._id} 
              item={item}
              type={item.type}
              onApprove={handleApprove}
              onRemove={handleRemove}
            />
          ))
        )}
      </div>
    </div>
  );
}
