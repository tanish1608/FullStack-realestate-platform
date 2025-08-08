import React from 'react';
import { Property } from '../types/property';
import PropertyCard from './PropertyCard';

interface SearchResultsProps {
  properties: Property[];
  loading: boolean;
  onPropertyHover: (property: Property | null) => void;
  totalResults: number;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  properties,
  loading,
  onPropertyHover,
  totalResults,
}) => {
  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {totalResults.toLocaleString()} results
          </h2>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Sort: </span>
            <select className="text-sm border rounded-lg px-2 py-1">
              <option>Homes for You</option>
              <option>Price (High to Low)</option>
              <option>Price (Low to High)</option>
              <option>Newest</option>
            </select>
          </div>
        </div>
      </div>

      <div className="p-4 grid grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 p-4 text-center">Loading properties...</div>
        ) : properties.length === 0 ? (
          <div className="col-span-2 p-4 text-center text-gray-600">
            No properties found matching your criteria
          </div>
        ) : (
          properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onMouseEnter={() => onPropertyHover(property)}
              onMouseLeave={() => onPropertyHover(null)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default SearchResults;