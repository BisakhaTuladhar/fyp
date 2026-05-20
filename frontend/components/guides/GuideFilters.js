'use client';
import { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';
import Button from '../ui/Button';

export default function GuideFilters({ filters, onFilterChange }) {
  const [isOpen, setIsOpen] = useState(false);

  const expertises = ['history', 'food', 'art', 'music', 'nature', 'photography'];
  const languages = ['english', 'spanish', 'french', 'mandarin', 'hindi', 'nepali'];

  const handleCheckbox = (category, value) => {
    const current = filters[category] || [];
    const updated = current.includes(value)
      ? current.filter(item => item !== value)
      : [...current, value];
    
    onFilterChange({ ...filters, [category]: updated });
  };

  const MobileFilterButton = () => (
    <Button 
      variant="outline" 
      className="md:hidden w-full mb-4 flex items-center justify-center"
      onClick={() => setIsOpen(!isOpen)}
    >
      <Filter className="w-4 h-4 mr-2" />
      {isOpen ? 'Hide Filters' : 'Show Filters'}
    </Button>
  );

  return (
    <div className="w-full">
      <MobileFilterButton />
      
      <div className={`space-y-6 ${isOpen ? 'block' : 'hidden'} md:block bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-subtle dark:shadow-none transition-colors`}>
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-bold text-gray-900 dark:text-white flex items-center">
            <Filter className="w-4 h-4 mr-2 text-primary-500" />
            Filters
          </h3>
          {(filters.expertise?.length > 0 || filters.languages?.length > 0 || filters.maxPrice < 1000) && (
            <button 
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
              onClick={() => onFilterChange({ expertise: [], languages: [], minPrice: 0, maxPrice: 1000 })}
            >
              Clear All
            </button>
          )}
        </div>

        {/* Pricing */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Price per hour</h4>
          <div className="flex items-center space-x-2">
            <input 
              type="number" 
              placeholder="Min" 
              className="w-full text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500 transition-colors"
              value={filters.minPrice || ''}
              onChange={(e) => onFilterChange({...filters, minPrice: Number(e.target.value)})}
            />
            <span className="text-gray-500 dark:text-gray-400">-</span>
            <input 
              type="number" 
              placeholder="Max" 
              className="w-full text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500 transition-colors"
              value={filters.maxPrice || ''}
              onChange={(e) => onFilterChange({...filters, maxPrice: Number(e.target.value)})}
            />
          </div>
        </div>

        {/* Expertise */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Expertise</h4>
          <div className="space-y-2">
            {expertises.map(exp => (
              <label key={exp} className="flex items-center">
                <input 
                  type="checkbox" 
                  className="rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-primary-600 focus:ring-primary-500 cursor-pointer"
                  checked={(filters.expertise || []).includes(exp)}
                  onChange={() => handleCheckbox('expertise', exp)}
                />
                <span className="ml-2 text-sm text-gray-600 dark:text-gray-300 capitalize cursor-pointer">{exp}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Languages */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Languages</h4>
          <div className="space-y-2">
            {languages.map(lang => (
              <label key={lang} className="flex items-center">
                <input 
                  type="checkbox" 
                  className="rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-primary-600 focus:ring-primary-500 cursor-pointer"
                  checked={(filters.languages || []).includes(lang)}
                  onChange={() => handleCheckbox('languages', lang)}
                />
                <span className="ml-2 text-sm text-gray-600 dark:text-gray-300 capitalize cursor-pointer">{lang}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
