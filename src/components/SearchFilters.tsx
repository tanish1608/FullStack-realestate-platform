import React from 'react';
import { X } from 'lucide-react';

interface SearchFiltersProps {
  isOpen: boolean;
  onClose: () => void;
  filters: SearchFilters;
  onFilterChange: (filters: SearchFilters) => void;
}

export interface SearchFilters {
  priceRange: [number, number];
  propertyType: string[];
  bedrooms: number | null;
  bathrooms: number | null;
  minArea: number | null;
}

const propertyTypes = ['Apartment', 'Villa', 'House', 'Plot', 'Commercial'];
const priceRanges = [
  { label: 'Under ₹50 Lac', min: 0, max: 5000000 },
  { label: '₹50 Lac - ₹1 Cr', min: 5000000, max: 10000000 },
  { label: '₹1 Cr - ₹2 Cr', min: 10000000, max: 20000000 },
  { label: '₹2 Cr - ₹5 Cr', min: 20000000, max: 50000000 },
  { label: 'Above ₹5 Cr', min: 50000000, max: 0 },
];

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  isOpen,
  onClose,
  filters,
  onFilterChange,
}) => {
  if (!isOpen) return null;

  const handlePriceRangeSelect = (min: number, max: number) => {
    onFilterChange({ ...filters, priceRange: [min, max] });
  };

  const handlePropertyTypeChange = (type: string) => {
    const updatedTypes = filters.propertyType.includes(type)
      ? filters.propertyType.filter(t => t !== type)
      : [...filters.propertyType, type];
    onFilterChange({ ...filters, propertyType: updatedTypes });
  };

  const handleReset = () => {
    onFilterChange({
      priceRange: [0, 0],
      propertyType: [],
      bedrooms: null,
      bathrooms: null,
      minArea: null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg w-full max-w-3xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">Search Filters</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Price Range */}
          <div>
            <h3 className="text-lg font-medium mb-3">Price Range</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {priceRanges.map((range, index) => (
                <button
                  key={index}
                  onClick={() => handlePriceRangeSelect(range.min, range.max)}
                  className={`px-4 py-2 rounded-lg border ${
                    filters.priceRange[0] === range.min && filters.priceRange[1] === range.max
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-gray-300 hover:border-blue-600'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          {/* Property Type */}
          <div>
            <h3 className="text-lg font-medium mb-3">Property Type</h3>
            <div className="flex flex-wrap gap-2">
              {propertyTypes.map(type => (
                <button
                  key={type}
                  onClick={() => handlePropertyTypeChange(type)}
                  className={`px-4 py-2 rounded-lg border ${
                    filters.propertyType.includes(type)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-gray-300 hover:border-blue-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Bedrooms & Bathrooms */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-medium mb-3">Bedrooms</h3>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, '5+'].map(num => (
                  <button
                    key={num}
                    onClick={() => onFilterChange({ ...filters, bedrooms: typeof num === 'number' ? num : 5 })}
                    className={`px-4 py-2 rounded-lg border ${
                      filters.bedrooms === (typeof num === 'number' ? num : 5)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 hover:border-blue-600'
                    }`}
                  >
                    {num} {num === 1 ? 'bed' : 'beds'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-lg font-medium mb-3">Bathrooms</h3>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, '5+'].map(num => (
                  <button
                    key={num}
                    onClick={() => onFilterChange({ ...filters, bathrooms: typeof num === 'number' ? num : 5 })}
                    className={`px-4 py-2 rounded-lg border ${
                      filters.bathrooms === (typeof num === 'number' ? num : 5)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 hover:border-blue-600'
                    }`}
                  >
                    {num} {num === 1 ? 'bath' : 'baths'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Area */}
          <div>
            <h3 className="text-lg font-medium mb-3">Minimum Area (sq.ft)</h3>
            <input
              type="number"
              placeholder="Min Area"
              value={filters.minArea || ''}
              onChange={(e) => onFilterChange({ ...filters, minArea: Number(e.target.value) || null })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end space-x-4">
          <button
            onClick={handleReset}
            className="px-6 py-2 border rounded-lg hover:bg-gray-50"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchFilters;