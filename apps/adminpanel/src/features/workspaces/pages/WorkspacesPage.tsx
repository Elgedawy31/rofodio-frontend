import { Button } from '@heroui/react';
import { Building2, Users, UserX } from 'lucide-react';
import { WorkspaceStatsCard } from '../components/WorkspaceStatsCard';
import { WorkspacesTable } from '../components/WorkspacesTable';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useWorkspaces } from '../hooks';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import UniPagination from '@/shared/ui/UniPagination';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';

export const WorkspacesPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  // Get search and status from URL parameters
  const searchFromUrl = searchParams.get('q') || '';
  const statusFromUrl = searchParams.get('status') || '';
  const [searchInput, setSearchInput] = useState(searchFromUrl); // For display in input
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchFromUrl); // For API calls

  // Use the workspaces hook to get all workspaces data with pagination
  const { data, isPending, isError, error } = useWorkspaces({
    page: currentPage,
    limit: pageSize,
    q: debouncedSearchTerm || undefined,
    status: statusFromUrl ? (statusFromUrl as 'active' | 'inactive') : undefined,
  });

  // Show error toast when there's an error
  useEffect(() => {
    if (isError && error) {
      toast.error(error?.message || 'Failed to load workspaces');
    }
  }, [isError, error]);

  // Transform API data to match table format
  const transformedWorkspaces =
    data?.workspaces?.map(workspace => ({
      id: workspace.id,
      name: workspace.name,
      adminEmail: workspace.admin?.email || 'No admin assigned',
      status: (workspace.isActive ? 'Active' : 'Inactive') as 'Active' | 'Suspended' | 'Inactive',
      createdDate: new Date(workspace.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      members: workspace.members?.length || 0,
    })) || [];

  // Calculate stats from real data using meta information
  const totalWorkspaces = data?.meta?.count || 0;
  const activeWorkspaces = data?.meta.activeCount || 0;
  const inactiveWorkspaces = data?.meta.inactiveCount || 0;

  // Debounce search input - wait 800ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchInput);

      // Update URL parameters
      const newParams = new URLSearchParams(searchParams);
      if (searchInput.trim()) {
        newParams.set('q', searchInput);
      } else {
        newParams.delete('q');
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

  // Handle filter button click to toggle status filter
  const handleFilterClick = () => {
    const newParams = new URLSearchParams(searchParams);

    if (statusFromUrl === 'active') {
      // Switch to inactive if currently active
      newParams.set('status', 'inactive');
    } else if (statusFromUrl === 'inactive') {
      // Remove filter if currently inactive
      newParams.delete('status');
    } else {
      // Add active filter if no filter is active
      newParams.set('status', 'active');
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

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Prepare pagination data for UniPagination component
  const paginationData = data?.meta
    ? {
        total: data.meta.count,
        page: data.meta.page,
        limit: data.meta.limit,
        pages: data.meta.totalPages,
      }
    : {
        total: 0,
        page: 1,
        limit: pageSize,
        pages: 1,
      };

  const statsData = [
    {
      title: 'Number of Workspaces',
      value: totalWorkspaces.toString(),
      icon: <Building2 className="w-6 h-6" />,
      variant: {
        light: '#ECF3FD',
        dark: '#2B3A55',
      },
    },
    {
      title: 'Active Workspaces',
      value: activeWorkspaces.toString(),
      icon: <Users className="w-6 h-6" />,
      variant: {
        light: '#F5F0FF',
        dark: '#3D2E61',
      },
    },
    {
      title: 'Inactive Workspaces',
      value: inactiveWorkspaces.toString(),
      icon: <UserX className="w-6 h-6" />,
      variant: {
        light: '#FDE9FF',
        dark: '#4A2A4F',
      },
    },
  ];

  // Show loading spinner while data is being fetched
  if (isPending) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-center items-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Current Workspaces</h1>
          <p className="text-gray-600 dark:text-gray-300 text-base">
            Monitor and manage all your active, pending, and suspended workspaces from a single dashboard. Quickly view details, identify performance.
          </p>
        </div>
        <Button
          onPress={() => navigate('new')}
          className="bg-[#14004A] px-4 dark:bg-[#6B5CA9] text-white hover:bg-[#14004A]/90 dark:hover:bg-[#6B5CA9]/90 text-lg  font-[400]">
          new workspace
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {statsData.map((stat, index) => (
          <WorkspaceStatsCard key={index} title={stat.title} value={stat.value} icon={stat.icon} variant={stat.variant} />
        ))}
      </div>

      {/* Workspaces Table */}
      <WorkspacesTable
        workspaces={transformedWorkspaces}
        isLoading={isPending}
        searchTerm={searchInput}
        onSearchChange={handleSearchChange}
        onFilterClick={handleFilterClick}
        isFilterActive={!!statusFromUrl}
      />

      {/* Pagination */}
      <UniPagination
        pagination={paginationData}
        onPageChange={handlePageChange}
        className="mt-6"
        showControls={true}
        size="md"
        variant="flat"
        color="primary"
      />
    </div>
  );
};
