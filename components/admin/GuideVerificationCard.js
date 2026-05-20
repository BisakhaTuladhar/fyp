'use client';
import { useState } from 'react';
import { CheckCircle, XCircle, FileText, Globe, Medal } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate } from '../../lib/utils';

export default function GuideVerificationCard({ application, onApprove, onReject }) {
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  const { user, expertise = [], certifications = [], createdAt, status } = application;

  const handleReject = () => {
    if (!showRejectInput) {
      setShowRejectInput(true);
    } else {
      if (!rejectReason.trim()) return alert("Please provide a reason for rejection.");
      onReject(application._id, rejectReason);
      setShowRejectInput(false);
      setRejectReason('');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 relative overflow-hidden flex flex-col h-full transition-colors">
      {status === 'approved' && <div className="absolute top-0 right-0 w-16 h-16 bg-green-500 transform rotate-45 translate-x-8 -translate-y-8" />}
      {status === 'rejected' && <div className="absolute top-0 right-0 w-16 h-16 bg-red-500 transform rotate-45 translate-x-8 -translate-y-8" />}
      
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
          <div className="flex-shrink-0 h-12 w-12 mr-4">
            {user.avatar ? (
              <img className="h-12 w-12 rounded-full object-cover border border-gray-100 dark:border-gray-700" src={user.avatar} alt="" />
            ) : (
              <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-primary-200 dark:from-primary-800 to-indigo-100 dark:to-indigo-900 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 text-lg">
                {user.name.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">{user.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
          </div>
        </div>
        <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Applied {formatDate(createdAt)}</span>
      </div>

      <div className="space-y-4 mb-6 flex-1">
        <div>
          <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 flex items-center">
            <Globe className="w-3.5 h-3.5 mr-1" /> Expertise
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {expertise.map(exp => <Badge key={exp} variant="secondary">{exp}</Badge>)}
            {expertise.length === 0 && <span className="text-sm text-gray-400 dark:text-gray-500 italic">None listed</span>}
          </div>
        </div>
        
        <div>
          <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 flex items-center">
            <Medal className="w-3.5 h-3.5 mr-1" /> Certifications
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {certifications.map(cert => <Badge key={cert} className="bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border-none">{cert}</Badge>)}
            {certifications.length === 0 && <span className="text-sm text-gray-400 dark:text-gray-500 italic">No formal certifications</span>}
          </div>
        </div>

        {/* Mock Document Attachments logic */}
        <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-100 dark:border-gray-600 flex items-center justify-between group cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
           <div className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
             <FileText className="w-4 h-4 mr-2 text-primary-500" /> ID_Verification.pdf
           </div>
           <span className="text-xs text-primary-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">View</span>
        </div>
      </div>

      {status === 'pending' && (
        <div className="mt-auto border-t border-gray-100 dark:border-gray-700 pt-4">
          {showRejectInput ? (
            <div className="space-y-3">
               <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Reason for Rejection</label>
                  <textarea 
                    className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2"
                    rows={2}
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    placeholder="E.g. Insufficient documentation"
                  />
               </div>
               <div className="flex space-x-2">
                 <Button className="w-full bg-red-600 hover:bg-red-700" onClick={handleReject}>Confirm Reject</Button>
                 <Button className="w-full" variant="outline" onClick={() => setShowRejectInput(false)}>Cancel</Button>
               </div>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Button className="flex-1 bg-green-600 hover:bg-green-700 border-none" onClick={() => onApprove(application._id)} leftIcon={<CheckCircle className="w-4 h-4" />}>
                Approve
              </Button>
              <Button className="flex-1 bg-white text-red-600 hover:bg-red-50 border-red-200 hover:border-red-300" variant="outline" onClick={handleReject} leftIcon={<XCircle className="w-4 h-4" />}>
                Reject
              </Button>
            </div>
          )}
        </div>
      )}
      
      {status === 'approved' && (
        <div className="mt-auto text-center font-bold text-green-600 text-sm py-2">Approved & Verified ✓</div>
      )}
      
      {status === 'rejected' && (
        <div className="mt-auto text-center font-bold text-red-600 text-sm py-2">Application Rejected ✕</div>
      )}
    </div>
  );
}
