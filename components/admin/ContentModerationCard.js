'use client';
import { useState } from 'react';
import { AlertCircle, CheckCircle, Trash2, Eye } from 'lucide-react';
import Badge from '../ui/Badge';
import { formatDate } from '../../lib/utils';
// Assuming native Next Image components or basic img tags for media
import Link from 'next/link';

export default function ContentModerationCard({ item, type = 'reported', onApprove, onRemove }) {
  // `item` could be a Post, Story, or Comment depending on abstraction
  // `type` differentiates between pending manual review or explicitly reported content
  
  const [actionReason, setActionReason] = useState('');
  const [showRemovalContext, setShowRemovalContext] = useState(false);

  const author = item.author || {};
  const mediaCount = item.media?.length || 0;

  const handleRemoval = () => {
    if (!showRemovalContext) {
      setShowRemovalContext(true);
    } else {
      onRemove(item._id, actionReason);
      setShowRemovalContext(false);
      setActionReason('');
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-subtle dark:shadow-none border ${type === 'reported' ? 'border-red-100 dark:border-red-900' : 'border-gray-100 dark:border-gray-700'} p-5 flex flex-col h-full transition-colors`}>
      
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center">
          <img src={author.avatar || `https://ui-avatars.com/api/?name=${author.name || 'User'}`} className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 mr-2" alt="" />
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white leading-tight hover:text-primary-600 cursor-pointer">{author.name}</h4>
            <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-medium">{formatDate(item.createdAt)}</span>
          </div>
        </div>
        
        <Badge className={type === 'reported' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'}>
          {type === 'reported' ? 'Reported' : 'Pending Review'}
        </Badge>
      </div>

      {/* Moderation Context (If Reported) */}
      {type === 'reported' && item.reports && (
        <div className="mb-4 bg-red-50 dark:bg-red-900/20 rounded-lg p-3 text-sm border border-red-100 dark:border-red-800">
          <div className="flex items-center text-red-800 dark:text-red-300 font-bold mb-1">
            <AlertCircle className="w-4 h-4 mr-1 shrink-0" />
            Reported {item.reports.length} times
          </div>
          <p className="text-red-700 dark:text-red-400 italic">"{item.reports[0]?.reason || 'Inappropriate content violated community guidelines.'}"</p>
        </div>
      )}

      {/* Content Preview */}
      <div className="flex-1 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700 mb-4 relative group">
        <Link href={`/posts/${item._id}`} target="_blank" className="absolute top-2 right-2 p-1.5 bg-white dark:bg-gray-700 rounded-md shadow-sm text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity">
          <Eye className="w-4 h-4" />
        </Link>
        
        <h5 className="font-bold text-gray-900 dark:text-white text-base mb-1 line-clamp-1">{item.title || 'Untitled'}</h5>
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-2 whitespace-pre-wrap">{item.content}</p>
        
        {mediaCount > 0 && (
          <div className="flex space-x-2 mt-3 cursor-pointer">
            {item.media.slice(0, 3).map((m, i) => (
              <div key={i} className="w-16 h-16 rounded-md bg-gray-200 overflow-hidden shrink-0 border border-gray-300">
                {m.type === 'video' ? (
                   <span className="flex items-center justify-center w-full h-full text-[10px] font-bold text-gray-500 bg-gray-300">VIDEO</span>
                ) : (
                   <img src={m.url} className="w-full h-full object-cover" alt="attachment" />
                )}
              </div>
            ))}
            {mediaCount > 3 && (
              <div className="w-16 h-16 rounded-md bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500">
                +{mediaCount - 3}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-auto pt-2 border-t border-gray-100 dark:border-gray-700">
        {showRemovalContext ? (
          <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <input 
              type="text" 
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2"
              placeholder="Reason for removal (Sent to author)"
              value={actionReason}
              onChange={(e) => setActionReason(e.target.value)}
            />
            <div className="flex space-x-2">
              <button 
                onClick={handleRemoval}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-1.5 rounded-lg text-sm transition-colors"
              >
                Confirm Delete
              </button>
              <button 
                onClick={() => setShowRemovalContext(false)}
                className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium py-1.5 rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => onApprove(item._id)}
              className="flex-1 bg-white hover:bg-green-50 border border-green-200 text-green-700 font-medium py-2 rounded-lg text-sm transition-colors flex items-center justify-center"
            >
              <CheckCircle className="w-4 h-4 mr-1.5" /> Approve
            </button>
            <button 
              onClick={handleRemoval}
              className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-100 font-medium py-2 rounded-lg text-sm transition-colors flex items-center justify-center"
            >
              <Trash2 className="w-4 h-4 mr-1.5" /> Remove
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
