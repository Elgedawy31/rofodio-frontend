import { Pagination } from '@heroui/react';

interface PaginationData {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface UniPaginationProps {
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  className?: string;
  showControls?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'flat' | 'bordered' | 'light' | 'faded';
  color?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
}

function UniPagination({
  pagination,
  onPageChange,
  className = '',
  showControls = true,
  size = 'md',
  variant = 'flat',
  color = 'primary',
}: UniPaginationProps) {
  const { page, pages, total, limit } = pagination;

  // Don't render pagination if there's only one page or no data
  if (pages <= 1 || total === 0) {
    return null;
  }

  // Calculate the range of items being displayed
  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className={`bg-white dark:bg-gray-800/50  rounded-lg p-4 ${className}`}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Results info */}
        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Showing <span className="font-semibold text-gray-900 dark:text-white">{startItem}</span> to{' '}
          <span className="font-semibold text-gray-900 dark:text-white">{endItem}</span> of{' '}
          <span className="font-semibold text-gray-900 dark:text-white">{total}</span> results
        </div>

        {/* Pagination component */}
        <Pagination
          total={pages}
          page={page}
          onChange={onPageChange}
          showControls={showControls}
          size={size}
          variant={variant}
          color={color}
          classNames={{
            wrapper: 'gap-0 overflow-visible h-8 rounded ',
            item: 'w-8 h-8 text-small  bg-transparent',
            cursor: 'bg-gradient-to-b shadow-lg from-primary-500 to-primary-600 dark:from-primary-400 dark:to-primary-500 text-white font-bold',
            prev: 'bg-transparent hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200',
            next: 'bg-transparent hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200',
          }}
          className="flex justify-center"
        />
      </div>
    </div>
  );
}

export default UniPagination;
