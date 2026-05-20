'use client';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import GuideCard from '../../../components/guides/GuideCard';
import GuideFilters from '../../../components/guides/GuideFilters';
import { Search } from 'lucide-react';
import { Loader, Skeleton } from '../../../components/ui/Loader';
import useGuides from '../../../hooks/useGuides';
import { useToast } from '../../../context/ToastContext';
import Button from '../../../components/ui/Button';

export default function GuidesSearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  
  const [filters, setFilters] = useState({
    expertise: searchParams.getAll('expertise') || [],
    languages: searchParams.getAll('languages') || [],
    minPrice: Number(searchParams.get('minPrice')) || 0,
    maxPrice: Number(searchParams.get('maxPrice')) || 1000,
    sortBy: searchParams.get('sortBy') || '-rating'
  });

  const { data: guides, loading, refetch } = useGuides({
    q: searchTerm,
    ...filters
  });

  useEffect(() => {
    // Build query string matching URL sync
    const params = new URLSearchParams();
    if (searchTerm) params.append('q', searchTerm);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.sortBy) params.append('sort', filters.sortBy);
    
    filters.expertise.forEach(exp => params.append('expertise', exp));
    filters.languages.forEach(lang => params.append('languages', lang));

    // Sync URL silently
    router.replace(`/guides?${params.toString()}`, { scroll: false });

    // Debounce search fetching naturally
    const timeout = setTimeout(() => {
      refetch();
    }, 500);
    
    return () => clearTimeout(timeout);
  }, [searchTerm, filters, router, refetch]);

  const handleSearch = (e) => {
    e.preventDefault();
    refetch();
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">Discover Local Guides</h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl">Find verified TreTies locals to unlock authentic experiences in your dream destinations.</p>
        
        {/* Top Search Bar */}
        <form onSubmit={handleSearch} className="mt-6 flex max-w-3xl">
          <div className="relative flex-grow flex items-stretch focus-within:z-10">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </div>
            <input
              type="text"
              name="search"
              id="search"
              className="focus:ring-primary-500 focus:border-primary-500 block w-full rounded-none rounded-l-md pl-10 sm:text-lg border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white py-3 transition-colors"
              placeholder="Search by city, country, or host name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button type="submit" size="lg" className="rounded-l-none px-8">
            Search
          </Button>
        </form>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 flex-shrink-0">
          <GuideFilters filters={filters} onFilterChange={setFilters} />
        </div>

        {/* Results Grid */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
              {loading ? 'Searching...' : `${guides.length} Guides Found`}
            </h2>
            <select 
              className="text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500"
              value={filters.sortBy}
              onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
            >
              <option value="-rating">Top Rated</option>
              <option value="hourlyRate">Price: Low to High</option>
              <option value="-hourlyRate">Price: High to Low</option>
              <option value="-totalReviews">Most Reviewed</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((skel) => (
                <div key={skel} className="h-80 w-full animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl" />
              ))}
            </div>
          ) : guides.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {guides.map((res) => (
                <GuideCard key={res.user._id} guide={res.user} profile={res.profile} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 transition-colors">
              <Search className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No guides found</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                We couldn't find any guides matching your criteria. Try adjusting your filters or searching a different city.
              </p>
              <div className="mt-6">
                <Button onClick={() => {
                  setSearchTerm('');
                  setFilters({ expertise: [], languages: [], minPrice: 0, maxPrice: 1000, sortBy: '-rating' });
                }}>
                  Clear All Filters
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
