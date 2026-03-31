import SearchComponent from '@/shared/ui/SearchComponent';
import { Card, CardBody, CardHeader, Button, Chip, Divider, Avatar } from '@heroui/react';
import { Clock, MessageSquare } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SupportCards } from '../components';
import UniPagination from '@/shared/ui/UniPagination';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { useTickets } from '../hooks';
import { getPriorityColor, getStatusColor } from '../utils/supportUtils';

export const SupportPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);

  // Get search and sort from URL parameters
  const searchFromUrl = searchParams.get('search') || '';
  const sortFromUrl = searchParams.get('sort') || '';
  const [searchInput, setSearchInput] = useState(searchFromUrl); // For display in input
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchFromUrl); // For API calls

  const { data, isPending, isError, error } = useTickets({
    page: currentPage,
    limit: 10,
    search: debouncedSearchTerm || undefined,
    sort: sortFromUrl || undefined,
  });

  useEffect(() => {
    if (isError && error) {
      toast.error(error?.message || 'Failed to load tickets');
    }
  }, [isError, error]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Debounce search input - wait 800ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchInput);

      // Update URL parameters
      const newParams = new URLSearchParams(searchParams);
      if (searchInput.trim()) {
        newParams.set('search', searchInput);
      } else {
        newParams.delete('search');
      }
      setSearchParams(newParams);
      setCurrentPage(1);
    }, 800);

    return () => clearTimeout(timer);
  }, [searchInput, searchParams, setSearchParams]);

  // Handle search input changes (immediate UI update)
  const handleSearchChange = (newSearchInput: string) => {
    setSearchInput(newSearchInput);
  };

  // Handle filter button click to toggle sort by createdAt
  const handleFilterClick = () => {
    const newParams = new URLSearchParams(searchParams);

    if (sortFromUrl === 'createdAt') {
      // Remove sort if it's already active
      newParams.delete('sort');
    } else {
      // Add sort by createdAt
      newParams.set('sort', 'createdAt');
    }

    setSearchParams(newParams);
  };

  // Sync search input with URL on component mount
  useEffect(() => {
    setSearchInput(searchFromUrl);
    setDebouncedSearchTerm(searchFromUrl);
  }, [searchFromUrl]);

  // Reset to first page when debounced search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm]);

  if (isPending) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-center items-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  const tickets = data?.tickets || [];

  return (
    <div className="p-6 space-y-6">
      {/* My Tickets */}
      <Card className="p-6 dark:bg-gray-800/50 space-y-4">
        <div className="p-4">{data?.pagination && <SupportCards paginationInfo={data?.pagination} />}</div>

        <CardHeader>
          <SearchComponent
            searchTerm={searchInput}
            setSearchTerm={handleSearchChange}
            title="Tickets history"
            onFilterClick={handleFilterClick}
            isFilterActive={sortFromUrl === 'createdAt'}
          />
        </CardHeader>
        <CardBody>
          {/* Parent Card wrapping all ticket cards */}
          <Card shadow="sm" className="bg-gray-50 dark:bg-gray-900/40 p-4">
            <div className="space-y-4">
              {tickets && tickets.length > 0 ? (
                tickets.map(ticket => (
                  <div key={ticket.id} className="flex flex-col gap-4 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex justify-between gap-3">
                      <div>
                        <span className="font-semibold text-[20px]">{ticket.id}</span>
                        <h4 className="font-semibold text-base text-gray-500 dark:text-gray-400 mt-1">{ticket.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{ticket.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Chip className="text-sm font-bold" color={getStatusColor(ticket.status)} variant="flat" size="md" radius="sm">
                          {ticket.status}
                        </Chip>
                        <Chip className="text-sm font-bold" color={getPriorityColor(ticket.priority)} variant="flat" size="md" radius="sm">
                          {ticket.priority}
                        </Chip>
                      </div>
                    </div>
                    <Divider className="my-2" />
                    {/* User info row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center text-gray-600 font-semibold dark:text-gray-300 text-sm gap-4">
                          <div className="flex items-center gap-2">
                            <Avatar size="sm" />
                            <span className="font-semibold text-sm">{ticket.createdBy.fullName}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-blue-900/20 flex items-center justify-center">
                              <MessageSquare size={20} className="text-gray-600 dark:text-gray-300" />
                            </div>
                            <div>
                              <span>{ticket.commentCount} Comments</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-blue-900/20 flex items-center justify-center">
                              <Clock size={20} className="text-gray-600 dark:text-gray-300" />
                            </div>
                            <div>
                              <span>Updated {new Date(ticket.updatedAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="bordered" className="text-base font-semibold" onClick={() => navigate(`/support/${ticket.id}`)}>
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">No tickets found</p>
                </div>
              )}
            </div>
          </Card>

          {/* Pagination */}
          {data?.pagination && (
            <div className="mt-6">
              <UniPagination pagination={data.pagination} onPageChange={handlePageChange} className="px-4" />
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
