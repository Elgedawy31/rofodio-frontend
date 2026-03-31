import { Button, Input } from '@heroui/react';
import { Filter, Search } from 'lucide-react';

interface SearchComponentProps {
  searchTerm: string;
  setSearchTerm: (e: string) => void;
  title: string;
  onFilterClick?: () => void;
  isFilterActive?: boolean;
}

function SearchComponent({ searchTerm, setSearchTerm, title, onFilterClick, isFilterActive }: SearchComponentProps) {
  return (
    <div className="flex justify-between items-center w-full">
      <h2 className="text-2xl font-bold">{title}</h2>
      <div className="flex items-center gap-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Input
              placeholder="Search"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="!rounded-full  shadow-none  w-72 font-semibold text-base bg-transparent "
              size="md"
              endContent={
                <Search className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 dark:text-gray-300 pointer-events-none" />
              }
              variant="bordered"
            />
          </div>
          <Button
            variant="flat"
            isIconOnly
            onPress={onFilterClick}
            className={`!rounded-full border shadow-none w-10 h-10 flex items-center justify-center transition-all duration-200 ${
              isFilterActive
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-400'
                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-transparent hover:border-gray-300 dark:hover:border-gray-600'
            }`}>
            <Filter
              className={`w-5 h-5 transition-colors duration-200 ${
                isFilterActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-200'
              }`}
            />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default SearchComponent;
