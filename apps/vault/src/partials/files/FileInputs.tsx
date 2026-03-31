import React from 'react';
import { Input } from '@heroui/react';
import { Search, SlidersHorizontal } from 'lucide-react';

interface FileInputsProps {
  onSearch?: (query: string) => void;
  placeholder?: string;
}

export default function FileInputs({ 
  onSearch = () => {}, 
  placeholder = "Search" 
}: FileInputsProps) {
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
  };

  return (
    <div className="w-full max-w-lg">
      <Input
        type="text"
        variant="bordered"
        radius="full"
        placeholder={placeholder}
        onChange={handleSearch}
        aria-label="Search"
        startContent={
          <Search className="h-5 w-5 text-gray-400 flex-shrink-0" />
        }
        endContent={
          <button 
            className="p-1 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all duration-200"
            aria-label="Filter options"
          >
            <SlidersHorizontal className="h-5 w-5 text-gray-400" />
          </button>
        }
      />
    </div>
  );
}
