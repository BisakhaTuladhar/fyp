'use client';
import { useState } from 'react';
import { Search, ChevronDown, ChevronUp, Filter } from 'lucide-react';

export default function DataTable({ 
  columns = [], 
  data = [], 
  renderRow,
  searchPlaceholder = "Search...",
  filterOptions = [],
  onFilterChange = null
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState(null);
  const [activeFilter, setActiveFilter] = useState('');

  // Apply Search, Filter, and Sort sequentially
  let processedData = [...data];

  if (searchTerm) {
    processedData = processedData.filter(item => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }

  if (activeFilter) {
    processedData = processedData.filter(item => 
      Object.values(item).some(val => String(val) === activeFilter)
    );
  }

  if (sortConfig) {
    processedData.sort((a, b) => {
      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];
      
      // Basic nested object extraction if mapped directly string-wise (e.g. 'user.name') - simplified here
      
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col transition-colors">
      
      {/* Table Controls Header */}
      <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
        
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg leading-5 bg-white dark:bg-gray-700 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm shadow-sm"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filterOptions.length > 0 && (
          <div className="relative w-full sm:w-auto flex shrink-0 items-center">
            <Filter className="w-4 h-4 text-gray-500 mr-2 absolute left-3 pointer-events-none" />
            <select
              className="block w-full pl-9 pr-8 py-2 border border-gray-300 dark:border-gray-600 rounded-lg leading-5 bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm shadow-sm font-medium text-gray-700 appearance-none cursor-pointer"
              value={activeFilter}
              onChange={(e) => {
                setActiveFilter(e.target.value);
                if (onFilterChange) onFilterChange(e.target.value);
              }}
            >
              <option value="">All Filter</option>
              {filterOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Responsive Wrapper */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900/50">
            <tr>
              {columns.map((col, i) => (
                <th 
                  key={i}
                  scope="col" 
                  className={`px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap ${col.sortable ? 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 select-none' : ''}`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center">
                    {col.label}
                    {col.sortable && sortConfig?.key === col.key && (
                      <span className="ml-1 text-primary-500">
                        {sortConfig.direction === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
            {processedData.length > 0 ? (
               processedData.map((item, index) => renderRow(item, index))
            ) : (
               <tr>
                 <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                   No data found.
                 </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Simple Pagination Mock UI Wrapper */}
      <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between sm:px-6">
        <p className="text-sm text-gray-700 dark:text-gray-300">
          Showing <span className="font-medium">1</span> to <span className="font-medium">{processedData.length}</span> of <span className="font-medium">{data.length}</span> results
        </p>
        <div className="flex space-x-2">
           <button className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 shadow-sm disabled:opacity-50">Prev</button>
           <button className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 shadow-sm disabled:opacity-50">Next</button>
        </div>
      </div>
    </div>
  );
}
