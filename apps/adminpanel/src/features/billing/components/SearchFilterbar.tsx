import { Search, Filter } from 'lucide-react';
import { Select, SelectItem } from '@heroui/react';
import { useState, useEffect, useRef } from 'react';

type FilterConfig = {
  name: string;
  options: { value: string; label: string }[];
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

type Props = {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filters?: FilterConfig[];
};

export default function SearchFilterBar({ searchTerm, setSearchTerm, filters = [] }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="flex items-center gap-4">
      {/* Search Input */}
      <div className="relative w-64">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-gray-400" />

        <input
          type="text"
          placeholder="Search"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="
            pl-10 pr-3 py-2 w-full
            rounded-full
            border border-gray-300 dark:border-gray-700
            bg-white dark:bg-gray-900
            text-sm text-gray-800 dark:text-gray-100
            placeholder-gray-500 dark:placeholder-gray-400
            outline-none focus:ring-2 focus:ring-blue-500
          "
        />
      </div>

      {/* Combined Filters Dropdown */}
      {filters.length > 0 && (
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="border border-gray-300 dark:border-gray-600 dark:bg-gray-900 h-10 w-10 rounded-full flex items-center justify-center">
            <Filter className="w-4 h-4 " />
          </button>

          {isOpen && (
            <div className="absolute z-50 right-0 mt-2 w-56 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
              {filters.map(filter => (
                <div key={filter.name} className="mb-2 last:mb-0">
                  <p className="text-xs font-medium text-gray-500 px-2 mb-1">{filter.placeholder}</p>
                  <Select
                    size="sm"
                    placeholder={filter.placeholder}
                    selectedKeys={filter.value ? [filter.value] : []}
                    onSelectionChange={keys => {
                      const selectedKey = Array.from(keys)[0] as string;
                      filter.onChange(selectedKey);
                      setIsOpen(false);
                    }}
                    aria-label={`Filter by ${filter.placeholder}`}>
                    {filter.options.map(option => (
                      <SelectItem key={option.value} className="dark:text-gray-300" aria-label={option.label}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </Select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
