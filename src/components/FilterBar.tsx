import { useState } from 'react';
import './FilterBar.css';

export interface FilterOptions {
  searchTerm: string;
  maxPrice: number | null;
  minGuests: number | null;
}

interface FilterBarProps {
  onFilterChange: (filters: FilterOptions) => void;
}

const FilterBar = ({ onFilterChange }: FilterBarProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minGuests, setMinGuests] = useState<number | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      searchTerm,
      maxPrice,
      minGuests,
    });
  };

  const handleReset = () => {
    setSearchTerm('');
    setMaxPrice(null);
    setMinGuests(null);
    onFilterChange({
      searchTerm: '',
      maxPrice: null,
      minGuests: null,
    });
  };

  return (
    <div className="filter-bar">
      <form onSubmit={handleSearch} className="filter-form">
        <div className="filter-group">
          <label htmlFor="search" className="filter-label">
            Search
          </label>
          <input
            type="text"
            id="search"
            className="filter-input"
            placeholder="Search hotels..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="maxPrice" className="filter-label">
            Max Price ($)
          </label>
          <input
            type="number"
            id="maxPrice"
            className="filter-input"
            placeholder="Any"
            min="0"
            value={maxPrice || ''}
            onChange={(e) =>
              setMaxPrice(e.target.value ? Number(e.target.value) : null)
            }
          />
        </div>

        <div className="filter-group">
          <label htmlFor="minGuests" className="filter-label">
            Min Guests
          </label>
          <input
            type="number"
            id="minGuests"
            className="filter-input"
            placeholder="Any"
            min="1"
            value={minGuests || ''}
            onChange={(e) =>
              setMinGuests(e.target.value ? Number(e.target.value) : null)
            }
          />
        </div>

        <div className="filter-actions">
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default FilterBar;

