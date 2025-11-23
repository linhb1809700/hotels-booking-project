import { useState, useEffect } from 'react';
import { Hotel, searchHotels, getHotels, getHotelsFallback } from '../firebase/hotels';
import HotelGrid from '../components/HotelGrid';
import FilterBar, { FilterOptions } from '../components/FilterBar';
import './Hotels.css';

const Hotels = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterOptions>({
    searchTerm: '',
    maxPrice: null,
    minGuests: null,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Initial load
  useEffect(() => {
    loadHotels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const loadHotels = async () => {
    setLoading(true);
    try {
      const hasFilters = 
        (filters.searchTerm && filters.searchTerm.trim()) || 
        filters.maxPrice !== null || 
        filters.minGuests !== null;

      if (hasFilters) {
        // Use search when filters are applied
        console.log('Searching with filters:', filters);
        const results = await searchHotels(
          filters.searchTerm.trim(), 
          {
            maxPrice: filters.maxPrice || undefined,
            minGuests: filters.minGuests || undefined,
          }
        );
        console.log('Search results:', results.length, results);
        setHotels(results);
        setHasMore(false);
      } else {
        // No filters, load all approved hotels
        try {
          const { hotels: newHotels, lastDoc } = await getHotels(undefined, 18);
          console.log('Loaded hotels (indexed query):', newHotels.length);
          setHotels(newHotels);
          setHasMore(!!lastDoc);
        } catch (indexError: any) {
          // If index is missing, use fallback query
          console.warn('Indexed query failed, using fallback:', indexError);
          if (indexError.code === 'failed-precondition') {
            console.log('Using fallback query (no index required)');
          }
          const fallbackHotels = await getHotelsFallback();
          console.log('Loaded hotels (fallback query):', fallbackHotels.length);
          setHotels(fallbackHotels);
          setHasMore(false);
        }
      }
    } catch (error: any) {
      console.error('Error loading hotels:', error);
      // Last resort: try fallback query
      try {
        const fallbackHotels = await getHotelsFallback();
        setHotels(fallbackHotels);
        console.log('Fallback query succeeded:', fallbackHotels.length, 'hotels');
      } catch (fallbackError: any) {
        console.error('All queries failed:', fallbackError);
        setHotels([]);
        alert('Failed to load hotels. Please check the browser console for details.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: FilterOptions) => {
    setFilters(newFilters);
    setCurrentPage(1);
    // Load hotels immediately with the new filters
    loadHotelsWithFilters(newFilters);
  };

  const loadHotelsWithFilters = async (filterOptions: FilterOptions) => {
    setLoading(true);
    try {
      const hasFilters = 
        (filterOptions.searchTerm && filterOptions.searchTerm.trim()) || 
        filterOptions.maxPrice !== null || 
        filterOptions.minGuests !== null;

      if (hasFilters) {
        // Use search when filters are applied
        console.log('Searching with filters:', filterOptions);
        const results = await searchHotels(
          filterOptions.searchTerm.trim(), 
          {
            maxPrice: filterOptions.maxPrice || undefined,
            minGuests: filterOptions.minGuests || undefined,
          }
        );
        console.log('Search results:', results.length, results);
        setHotels(results);
        setHasMore(false);
      } else {
        // No filters, load all approved hotels
        try {
          const { hotels: newHotels, lastDoc } = await getHotels(undefined, 18);
          console.log('Loaded hotels (indexed query):', newHotels.length);
          setHotels(newHotels);
          setHasMore(!!lastDoc);
        } catch (indexError: any) {
          // If index is missing, use fallback query
          console.warn('Indexed query failed, using fallback:', indexError);
          if (indexError.code === 'failed-precondition') {
            console.log('Using fallback query (no index required)');
          }
          const fallbackHotels = await getHotelsFallback();
          console.log('Loaded hotels (fallback query):', fallbackHotels.length);
          setHotels(fallbackHotels);
          setHasMore(false);
        }
      }
    } catch (error: any) {
      console.error('Error loading hotels:', error);
      // Last resort: try fallback query
      try {
        const fallbackHotels = await getHotelsFallback();
        setHotels(fallbackHotels);
        console.log('Fallback query succeeded:', fallbackHotels.length, 'hotels');
      } catch (fallbackError: any) {
        console.error('All queries failed:', fallbackError);
        setHotels([]);
        alert('Failed to load hotels. Please check the browser console for details.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="hotels-page">
        <h1 className="page-title">Hotels</h1>
        <FilterBar onFilterChange={handleFilterChange} />
        <HotelGrid hotels={hotels} loading={loading} />
        {!loading && hotels.length > 0 && hasMore && (
          <div className="pagination">
            <button
              className="btn btn-primary"
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Hotels;

