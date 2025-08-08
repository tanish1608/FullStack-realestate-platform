import React, { useState } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { SearchFilters as SearchFiltersType } from './SearchFilters';

interface SearchHeaderProps {
  onOpenFilters: () => void;
  filters: SearchFiltersType;
  onFilterChange: (filters: SearchFiltersType) => void;
  onSearch: (location: string) => void;
}

const SearchHeader: React.FC<SearchHeaderProps> = ({ 
  onOpenFilters, 
  filters, 
  onFilterChange,
  onSearch,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeListingType, setActiveListingType] = useState<'sale' | 'rent'>('sale');
  const [activePriceRange, setActivePriceRange] = useState<[number, number]>([0, 0]);
  const [activeBeds, setActiveBeds] = useState<number | null>(null);
  const [activeHomeType, setActiveHomeType] = useState<string[]>([]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  const handleListingTypeChange = (type: 'sale' | 'rent') => {
    setActiveListingType(type);
    // Update filters
  };

  const priceRanges = [
    { label: 'Under ₹50L', min: 0, max: 5000000 },
    { label: '₹50L - 1Cr', min: 5000000, max: 10000000 },
    { label: '₹1Cr - 2Cr', min: 10000000, max: 20000000 },
    { label: 'Above ₹2Cr', min: 20000000, max: 0 },
  ];

  const bedOptions = [1, 2, 3, 4, '5+'];
  const homeTypes = ['House', 'Apartment', 'Villa', 'Plot'];

  return (
    <div className="bg-white border-b sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <form onSubmit={handleSearch} className="flex items-center mb-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by city, locality, or landmark..."
            className="flex-1 px-4 py-2 border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700"
          >
            <Search className="h-5 w-5" />
          </button>
        </form>

        <div className="flex items-center space-x-4">
          <div className="relative group">
            <button className={`px-4 py-2 rounded-lg flex items-center ${
              activeListingType === 'sale' ? 'bg-blue-600 text-white' : 'border hover:border-blue-600'
            }`}>
              For Sale <ChevronDown className="h-4 w-4 ml-2" />
            </button>
            <div className="hidden group-hover:block absolute top-full left-0 mt-1 w-48 bg-white border rounded-lg shadow-lg">
              <button 
                className={`block w-full text-left px-4 py-2 hover:bg-gray-50 ${
                  activeListingType === 'sale' ? 'text-blue-600' : ''
                }`}
                onClick={() => handleListingTypeChange('sale')}
              >
                For Sale
              </button>
              <button 
                className={`block w-full text-left px-4 py-2 hover:bg-gray-50 ${
                  activeListingType === 'rent' ? 'text-blue-600' : ''
                }`}
                onClick={() => handleListingTypeChange('rent')}
              >
                For Rent
              </button>
            </div>
          </div>

          <div className="relative group">
            <button className="px-4 py-2 border rounded-lg hover:border-blue-600 flex items-center">
              Price <ChevronDown className="h-4 w-4 ml-2" />
            </button>
            <div className="hidden group-hover:block absolute top-full left-0 mt-1 w-48 bg-white border rounded-lg shadow-lg">
              {priceRanges.map((range, index) => (
                <button
                  key={index}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-50"
                  onClick={() => {
                    setActivePriceRange([range.min, range.max]);
                    onFilterChange({ ...filters, priceRange: [range.min, range.max] });
                  }}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative group">
            <button className="px-4 py-2 border rounded-lg hover:border-blue-600 flex items-center">
              Beds & Baths <ChevronDown className="h-4 w-4 ml-2" />
            </button>
            <div className="hidden group-hover:block absolute top-full left-0 mt-1 w-48 bg-white border rounded-lg shadow-lg">
              <div className="p-4">
                <h3 className="font-medium mb-2">Bedrooms</h3>
                <div className="flex flex-wrap gap-2">
                  {bedOptions.map((num) => (
                    <button
                      key={num}
                      className={`px-3 py-1 rounded border ${
                        activeBeds === (typeof num === 'number' ? num : 5)
                          ? 'bg-blue-600 text-white'
                          : 'hover:border-blue-600'
                      }`}
                      onClick={() => {
                        const beds = typeof num === 'number' ? num : 5;
                        setActiveBeds(beds);
                        onFilterChange({ ...filters, bedrooms: beds });
                      }}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="relative group">
            <button className="px-4 py-2 border rounded-lg hover:border-blue-600 flex items-center">
              Home Type <ChevronDown className="h-4 w-4 ml-2" />
            </button>
            <div className="hidden group-hover:block absolute top-full left-0 mt-1 w-48 bg-white border rounded-lg shadow-lg">
              {homeTypes.map((type) => (
                <button
                  key={type}
                  className={`block w-full text-left px-4 py-2 hover:bg-gray-50 ${
                    activeHomeType.includes(type) ? 'text-blue-600' : ''
                  }`}
                  onClick={() => {
                    const newTypes = activeHomeType.includes(type)
                      ? activeHomeType.filter(t => t !== type)
                      : [...activeHomeType, type];
                    setActiveHomeType(newTypes);
                    onFilterChange({ ...filters, propertyType: newTypes });
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={onOpenFilters}
            className="px-4 py-2 border rounded-lg hover:border-blue-600 flex items-center"
          >
            More <ChevronDown className="h-4 w-4 ml-2" />
          </button>

          <button className="ml-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Save search
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchHeader;