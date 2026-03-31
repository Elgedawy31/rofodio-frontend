import React from 'react';
import { Search, Star, Clock, Grid, Loader2 } from 'lucide-react';
import { Input } from '@heroui/input';
import { Button } from '@heroui/button';
import { motion } from 'framer-motion';
import { SearchAndFiltersProps, FilterType } from '../../../types/flowchart.type';

const SearchAndFilters: React.FC<SearchAndFiltersProps> = ({
    searchQuery,
    onSearchChange,
    activeFilter,
    onFilterChange,
    isSearching = false,
}) => {
    const filters: { key: FilterType; label: string; icon: React.ReactNode }[] = [
        { key: 'all', label: 'All', icon: <Grid size={16} /> },
        { key: 'favorites', label: 'Favorites', icon: <Star size={16} /> },
        { key: 'recent', label: 'Recent', icon: <Clock size={16} /> },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-6 flex flex-col sm:flex-row gap-4"
        >
            {/* Search Bar */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="flex-1 max-w-md"
            >
                <Input
                    type="text"
                    placeholder="Search flowcharts..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    startContent={
                        isSearching ? (
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            >
                                <Loader2 className="text-primary" size={18} />
                            </motion.div>
                        ) : (
                            <Search className="text-default-400" size={18} />
                        )
                    }
                    variant="bordered"
                    size="lg"
                    classNames={{
                        input: "text-small",
                        inputWrapper: "h-12",
                    }}
                />
            </motion.div>

            {/* Filter Buttons */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="flex items-center gap-2"
            >
                {filters.map((filter, index) => (
                    <motion.div
                        key={filter.key}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Button
                            variant={activeFilter === filter.key ? 'solid' : 'bordered'}
                            color={activeFilter === filter.key ? 'primary' : 'default'}
                            onClick={() => onFilterChange(filter.key)}
                            startContent={filter.icon}
                            size="lg"
                            className="font-medium transition-all duration-200"
                        >
                            {filter.label}
                        </Button>
                    </motion.div>
                ))}
            </motion.div>
        </motion.div>
    );
};

export default SearchAndFilters;
