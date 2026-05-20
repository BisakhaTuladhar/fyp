'use client';
import { useState, useEffect } from 'react';
import GuideVerificationCard from '../../../../components/admin/GuideVerificationCard';
import { useToast } from '../../../../context/ToastContext';

export default function AdminGuidesPage() {
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const toast = useToast();

  useEffect(() => {
    // Mocking API
    setTimeout(() => {
      setApplications([
        {
          _id: '1', user: { name: 'Alex Mountain', email: 'alex@example.com' },
          expertise: ['Hiking', 'Photography'], certifications: ['Wilderness First Responder'],
          createdAt: new Date().toISOString(), status: 'pending'
        },
        {
          _id: '2', user: { name: 'Sarah City', email: 'sarah@example.com' },
          expertise: ['Culinary', 'History'], certifications: [],
          createdAt: new Date().toISOString(), status: 'pending'
        },
        {
          _id: '3', user: { name: 'John Doe', email: 'john@example.com' },
          expertise: ['Nightlife'], certifications: [],
          createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'approved'
        }
      ]);
    }, 400);
  }, []);

  const handleApprove = (id) => {
    setApplications(prev => prev.map(app => app._id === id ? { ...app, status: 'approved' } : app));
    toast.success('Guide application approved');
  };

  const handleReject = (id, reason) => {
    setApplications(prev => prev.map(app => app._id === id ? { ...app, status: 'rejected' } : app));
    toast.info(`Application rejected: ${reason}`);
  };

  const filteredApps = applications.filter(app => app.status === activeTab);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Guide Verification Pipeline</h1>
        <p className="text-gray-500 mt-1 dark:text-gray-400">Review applicant expertise and documentation to ensure platform quality.</p>
      </div>

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['pending', 'approved', 'rejected'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors
                ${activeTab === tab ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
              `}
            >
              {tab} ( {applications.filter(a => a.status === tab).length} )
            </button>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        {filteredApps.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500 border-2 border-dashed border-gray-200 rounded-2xl">
            No applications found in this category.
          </div>
        ) : (
          filteredApps.map(app => (
            <GuideVerificationCard 
              key={app._id} 
              application={app}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          ))
        )}
      </div>
    </div>
  );
}
