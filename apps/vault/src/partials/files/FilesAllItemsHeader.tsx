import React, { useState } from 'react';
import { ArrowUp, ArrowDown, MoreVertical } from 'lucide-react';
import { Select, SelectItem } from "@heroui/react";

interface FilesAllItemsHeaderProps {
  onMoreOptions?: () => void;
  onSortChange?: (sortOption: string, direction: 'asc' | 'desc') => void;
}

const sortOptions = [
  { key: "onTop", label: "On Top" },
  { key: "mixed", label: "Mixed" }
];

const FilesAllItemsHeader: React.FC<FilesAllItemsHeaderProps> = ({
  onMoreOptions = () => {},
  onSortChange = () => {},
}) => {
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedSort, setSelectedSort] = useState("name");
  
  const handleSortChange = (value: string) => {
    setSelectedSort(value);
    onSortChange(value, sortDirection);
  };
  
  const toggleSortDirection = () => {
    const newDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    setSortDirection(newDirection);
    onSortChange(selectedSort, newDirection);
  };
  return (
    <div className="w-full">
      <div className="flex justify-between items-center w-full py-3">
        <h2 className="text-xl font-medium text-gray-900 dark:text-white">All Items</h2>
        
        <div className="flex items-center space-x-2">
          <button 
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200 rounded-full dark:bg-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label={sortDirection === 'asc' ? "Sort ascending" : "Sort descending"}
            onClick={toggleSortDirection}
          >
            {sortDirection === 'asc' ? (
              <ArrowUp className="w-5 h-5" />
            ) : (
              <ArrowDown className="w-5 h-5" />
            )}
          </button>
          
          <Select
            className="max-w-28 min-w-28 sm:flex-1 "
            labelPlacement={'outside-left'}
            placeholder="Sort"
            selectedKeys={[selectedSort]}
            onChange={(e) => handleSortChange(e.target.value)}
            variant="bordered"
          >
            {sortOptions.map((option) => (
              <SelectItem key={option.key}>{option.label}</SelectItem>
            ))}
          </Select>
          
          <button 
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200 rounded-full dark:bg-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            onClick={onMoreOptions}
            aria-label="More options"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>
      
    </div>
  );
};

export default FilesAllItemsHeader;
