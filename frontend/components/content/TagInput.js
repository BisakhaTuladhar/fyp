'use client';
import { useState } from 'react';
import { X, Tag } from 'lucide-react';
import Badge from '../ui/Badge';

export default function TagInput({ tags = [], onChange, placeholder = "Add tags (press Enter)..." }) {
  const [inputValue, setInputValue] = useState('');

  // Popular/Recommended tags based on application scope
  const popularTags = ['culture', 'food', 'local-life', 'history', 'adventure', 'music', 'art'];

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputValue);
    }
  };

  const addTag = (value) => {
    const trimmed = value.trim().toLowerCase().replace(/[^a-z0-9-]/g, ''); // Convert to slug style
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInputValue('');
  };

  const removeTag = (tagToRemove) => {
    onChange(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="w-full">
      <div className="relative border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus-within:ring-1 focus-within:ring-primary-500 focus-within:border-primary-500 bg-white dark:bg-gray-800 p-2">
        <div className="flex flex-wrap items-center gap-2">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" size="md" className="flex items-center gap-1 font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300">
              #{tag}
              <button
                type="button"
                className="ml-1 text-primary-500 hover:text-primary-800 focus:outline-none"
                onClick={() => removeTag(tag)}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </Badge>
          ))}
          <div className="flex-1 min-w-[120px]">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="block w-full border-0 focus:ring-0 p-1 text-sm text-gray-900 dark:text-white dark:bg-transparent placeholder-gray-400 dark:placeholder-gray-500"
              placeholder={tags.length === 0 ? placeholder : "Add more tags..."}
            />
          </div>
        </div>
      </div>
      
      {/* Suggestions */}
      <div className="mt-3">
        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center mb-2">
          <Tag className="w-3 h-3 mr-1" /> Suggested topics:
        </p>
        <div className="flex flex-wrap gap-2">
          {popularTags.filter(pt => !tags.includes(pt)).map(pt => (
            <button
              key={pt}
              type="button"
              onClick={() => addTag(pt)}
              className="px-2.5 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              +{pt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
