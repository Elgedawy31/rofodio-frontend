import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@heroui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import FlowChartsHeader from './components/FlowChartsHeader';
import SearchAndFilters from './components/SearchAndFilters';
import FlowChartsGrid from './components/FlowChartsGrid';
import FlowChartsList from './components/FlowChartsList';
import QuickViewModal from './components/QuickViewModal';
import { FlowChart, ViewMode, FilterType } from '../../types/flowchart.type';
import {
    useFlowcharts,
    useUpdateFlowchart,
    useDeleteFlowchart
} from '@/lib/actions/flowcharts.actions';
import { showErrorToast } from '@rofodio/ui/show-error-toast';
import DeleteModal from '@rofodio/ui/del-modal';
import LoadingSpinner from '@rofodio/ui/loading-spinner';
import { mainPath } from '@/types/constants';
import Container from '@rofodio/ui/container';

// Configuration: Set to true when backend search is ready
const USE_BACKEND_SEARCH = false;

// Custom hook for debounced search
const useDebounce = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};

const FlowCharts: React.FC = () => {
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState<ViewMode>(localStorage.getItem('flowchartViewMode') as ViewMode || 'grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');
    const [selectedFlowChart, setSelectedFlowChart] = useState<FlowChart | null>(null);
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedFlowChartForDelete, setSelectedFlowChartForDelete] = useState<FlowChart | null>(null);
    const [page, setPage] = useState(1);
    const [limit] = useState(12);

    // Debounce search query for performance optimization
    const debouncedSearchQuery = useDebounce(searchQuery, 300);

    // Query parameters - switches between backend and frontend search
    const queryParams = useMemo(() => {
        if (USE_BACKEND_SEARCH) {
            // Backend search implementation
            return {
                page,
                limit,
                search: debouncedSearchQuery.trim() || undefined,
                isFavorite: activeFilter === 'favorites' ? true : undefined,
            };
        } else {
            // Frontend search implementation (current)
            return {
                page,
                limit,
                // Remove search from API call for frontend search
                isFavorite: activeFilter === 'favorites' ? true : undefined,
            };
        }
    }, [page, limit, debouncedSearchQuery, activeFilter]);

    // Fetch flowcharts using the API
    const { data: flowchartsResponse, isPending, isError, error } = useFlowcharts(queryParams);

    const allFlowcharts = flowchartsResponse?.data || [];
    const pagination = flowchartsResponse?.pagination;

    // Frontend search and filtering (only when not using backend search)
    const flowcharts = useMemo(() => {
        if (USE_BACKEND_SEARCH) {
            // When using backend search, return data as-is (already filtered by API)
            return allFlowcharts;
        }

        // Frontend search implementation
        let filtered = [...allFlowcharts];

        // Apply search filter (frontend only)
        if (debouncedSearchQuery.trim()) {
            const query = debouncedSearchQuery.toLowerCase().trim();
            filtered = filtered.filter(flowchart =>
                flowchart.title.toLowerCase().includes(query) ||
                flowchart.description.toLowerCase().includes(query) ||
                flowchart.tags.some(tag => tag.toLowerCase().includes(query)) ||
                flowchart.project?.name.toLowerCase().includes(query)
            );
        }

        return filtered;
    }, [allFlowcharts, debouncedSearchQuery]);

    // Initialize hooks for operations
    const { updateFlowchart, isPending: isUpdating } = useUpdateFlowchart(selectedFlowChart?.id || '');
    const { deleteFlowchart, isPending: isDeleting } = useDeleteFlowchart(selectedFlowChartForDelete?.id || '');

    // Apply client-side filtering for 'recent' filter since it's not handled by API
    const filteredFlowCharts = useMemo(() => {
        if (activeFilter === 'recent') {
            return [...flowcharts]
                .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                .slice(0, 10);
        }
        return flowcharts;
    }, [flowcharts, activeFilter]);

    const handleCreateNew = useCallback(() => {
        navigate(`${mainPath}/flowcharts/new`);
    }, [navigate]);

    const handleView = useCallback((flowChart: FlowChart) => {
        setSelectedFlowChart(flowChart);
        setIsQuickViewOpen(true);
    }, []);

    const handleEdit = useCallback((flowChart: FlowChart) => {
        navigate(`${mainPath}/flowCharts/${flowChart?.id}`);
    }, [navigate]);

    const handleDeleteClick = useCallback((flowChartId: string) => {
        const flowChart = flowcharts.find(fc => fc.id === flowChartId);
        if (flowChart) {
            setSelectedFlowChartForDelete(flowChart);
            setIsDeleteOpen(true);
        }
    }, [flowcharts]);

    const handleDeleteConfirm = useCallback(async () => {
        if (!selectedFlowChartForDelete) return;

        try {
            await deleteFlowchart({ id: selectedFlowChartForDelete.id });
            toast.success('Flowchart deleted successfully');
        } catch (error) {
            showErrorToast(error);
        } finally {
            setIsDeleteOpen(false);
            setSelectedFlowChartForDelete(null);
        }
    }, [selectedFlowChartForDelete, deleteFlowchart]);

    const handleToggleFavorite = useCallback(async (flowChartId: string) => {
        try {
            const currentFlowchart = flowcharts.find(fc => fc.id === flowChartId);
            if (!currentFlowchart) return;

            // Optimistic update - update UI immediately
            const updatedFlowcharts = flowcharts.map(fc =>
                fc.id === flowChartId
                    ? { ...fc, isFavorite: !fc.isFavorite }
                    : fc
            );

            setSelectedFlowChart(currentFlowchart);
            await updateFlowchart({ isFavorite: !currentFlowchart.isFavorite });

            toast.success(
                currentFlowchart.isFavorite
                    ? 'Removed from favorites'
                    : 'Added to favorites'
            );
        } catch (error) {
            showErrorToast(error);
        }
    }, [flowcharts, updateFlowchart]);

    const handleCloseQuickView = useCallback(() => {
        setIsQuickViewOpen(false);
        setSelectedFlowChart(null);
    }, []);

    // Reset page when debounced search or filter changes
    useEffect(() => {
        setPage(1);
    }, [debouncedSearchQuery, activeFilter]);

    const pageVariants = {
        initial: { opacity: 0, y: 20 },
        in: { opacity: 1, y: 0 },
        out: { opacity: 0, y: -20 }
    };

    const pageTransition = {
        type: 'tween',
        ease: 'anticipate',
        duration: 0.5
    };

    // Loading state
    if (isPending) {
        return (
            <motion.div
                initial="initial"
                animate="in"
                variants={pageVariants}
                transition={pageTransition}
                className="min-h-screen bg-background flex items-center justify-center"
            >
                <LoadingSpinner />
            </motion.div>
        );
    }

    // Error state
    if (isError) {
        return (
            <motion.div
                initial="initial"
                animate="in"
                variants={pageVariants}
                transition={pageTransition}
                className="min-h-screen bg-background flex items-center justify-center"
            >
                <div className="text-center">
                    <div className="text-6xl mb-4">⚠️</div>
                    <h2 className="text-xl font-semibold text-foreground mb-2">
                        Failed to load flowcharts
                    </h2>
                    <p className="text-default-500 mb-4">
                        {error?.message || 'Something went wrong'}
                    </p>
                    <Button
                        color="primary"
                        onPress={() => window.location.reload()}
                    >
                        Try Again
                    </Button>
                </div>
            </motion.div>
        );
    }
    const onViewModeChange = (mode: ViewMode) => {
        // set the flowchart view mode on the local storage
        localStorage.setItem('flowchartViewMode', mode);
        setViewMode(mode);
    }
    return (
        <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
            className="p-6 bg-mainBg dark:bg-gray-900 min-h-screen"
        >
            <Container>
                {/* Header */}
                <FlowChartsHeader
                    onCreateNew={handleCreateNew}
                    viewMode={viewMode}
                    onViewModeChange={onViewModeChange}
                />

                {/* Search and Filters */}
                <SearchAndFilters
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    activeFilter={activeFilter}
                    onFilterChange={setActiveFilter}
                    isSearching={searchQuery !== debouncedSearchQuery && searchQuery.length > 0}
                />

                {/* Content Area */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-8"
                >
                    <AnimatePresence mode="wait">
                        {filteredFlowCharts.length === 0 ? (
                            <motion.div
                                key="empty-state"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.3 }}
                                className="text-center py-16"
                            >
                                <motion.div
                                    initial={{ y: 20 }}
                                    animate={{ y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="text-6xl mb-4"
                                >
                                    📊
                                </motion.div>
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="text-default-500 text-lg mb-6"
                                >
                                    {searchQuery || activeFilter !== 'all'
                                        ? 'No flowcharts match your criteria'
                                        : 'No flowcharts found'
                                    }
                                </motion.div>
                                {!searchQuery && activeFilter === 'all' && (
                                    <motion.div
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.3 }}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <Button
                                            color="primary"
                                            size="lg"
                                            onClick={handleCreateNew}
                                            className="font-medium"
                                        >
                                            Create Your First Flowchart
                                        </Button>
                                    </motion.div>
                                )}
                            </motion.div>
                        ) : (
                            <motion.div
                                key={`${viewMode}-view`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                {viewMode === 'grid' ? (
                                    <FlowChartsGrid
                                        flowCharts={filteredFlowCharts}
                                        onView={handleView}
                                        onEdit={handleEdit}
                                        onDelete={handleDeleteClick}
                                        onToggleFavorite={handleToggleFavorite}
                                    />
                                ) : (
                                    <FlowChartsList
                                        flowCharts={filteredFlowCharts}
                                        onView={handleView}
                                        onEdit={handleEdit}
                                        onDelete={handleDeleteClick}
                                        onToggleFavorite={handleToggleFavorite}
                                    />
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Pagination */}
                    {pagination && pagination.totalPages > 1 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            className="flex justify-center mt-8"
                        >
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="bordered"
                                    size="sm"
                                    isDisabled={page <= 1}
                                    onClick={() => setPage(page - 1)}
                                >
                                    Previous
                                </Button>

                                <span className="px-4 py-2 text-sm text-default-500">
                                    Page {page} of {pagination.totalPages}
                                </span>

                                <Button
                                    variant="bordered"
                                    size="sm"
                                    isDisabled={page >= pagination.totalPages}
                                    onClick={() => setPage(page + 1)}
                                >
                                    Next
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </motion.div>
            </Container>

            {/* Quick View Modal */}
            {selectedFlowChart && (
                <QuickViewModal
                    flowChart={selectedFlowChart}
                    isOpen={isQuickViewOpen}
                    onClose={handleCloseQuickView}
                    onEdit={() => handleEdit(selectedFlowChart)}
                />
            )}

            {/* Delete Modal */}
            {isDeleteOpen && selectedFlowChartForDelete && (
                <DeleteModal
                    isOpen={isDeleteOpen}
                    onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
                    onClose={() => {
                        setIsDeleteOpen(false);
                        setSelectedFlowChartForDelete(null);
                    }}
                    deleteHandler={handleDeleteConfirm}
                    isPending={isDeleting}
                    deleteMessage={`Are you sure you want to delete flowchart "${selectedFlowChartForDelete.title}"?`}
                    title="Flowchart"
                />
            )}
        </motion.div>
    );
};

export default FlowCharts;
