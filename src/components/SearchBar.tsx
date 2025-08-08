import React from 'react';
import { Search, Sliders } from 'lucide-react';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearch: () => void;
  onOpenFilters: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  onSearchChange,
  onSearch,
  onOpenFilters,
}) => {
  return (
    <div className="p-4 border-b">
      <div className="flex items-center space-x-2 mb-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by city or address..."
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button 
          onClick={onSearch}
          className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Search className="h-5 w-5" />
        </button>
      </div>
      
      <button 
        onClick={onOpenFilters}
        className="w-full flex items-center justify-center space-x-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
      >
        <Sliders className="h-5 w-5" />
        <span>Filters</span>
      </button>
    </div>
  );
};

export default SearchBar;