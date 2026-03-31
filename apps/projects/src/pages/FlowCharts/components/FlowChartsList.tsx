import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, Star, Calendar, Tag, MoreVertical } from 'lucide-react';
import { Card, CardBody } from '@heroui/card';
import { Button } from '@heroui/button';
import { Chip } from '@heroui/chip';
import { Avatar } from '@heroui/avatar';
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from '@heroui/dropdown';
import { motion } from 'framer-motion';
import { FlowChartsListProps } from '../../../types/flowchart.type';
import { formatDateTime } from './FlowChartCard';

// Individual FlowChart List Item Component with optimistic updates
const FlowChartListItem: React.FC<{
    flowChart: any;
    onView: (flowChart: any) => void;
    onEdit: (flowChart: any) => void;
    onDelete: (flowChartId: string) => void;
    onToggleFavorite: (flowChartId: string) => void;
    index: number;
}> = ({ flowChart, onView, onEdit, onDelete, onToggleFavorite, index }) => {
    // Optimistic favorite state
    const [optimisticFavorite, setOptimisticFavorite] = useState(flowChart.isFavorite);
    const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);

    // Update optimistic state when flowChart prop changes
    useEffect(() => {
        setOptimisticFavorite(flowChart.isFavorite);
    }, [flowChart.isFavorite]);

    // Handle optimistic favorite toggle
    const handleFavoriteToggle = async () => {
        if (isFavoriteLoading) return; // Prevent multiple clicks

        const previousState = optimisticFavorite;
        const newState = !optimisticFavorite;

        // Optimistic update - show change immediately
        setOptimisticFavorite(newState);
        setIsFavoriteLoading(true);

        try {
            await onToggleFavorite(flowChart.id);
            // Success - the parent component will update flowChart.isFavorite
            // which will sync with our optimistic state via useEffect
        } catch (error) {
            // Error - revert to previous state
            setOptimisticFavorite(previousState);
            console.error('Failed to toggle favorite:', error);
        } finally {
            setIsFavoriteLoading(false);
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -20, scale: 0.95 },
        visible: {
            opacity: 1,
            x: 0,
            scale: 1,
            transition: {
                duration: 0.4,
                ease: "easeOut",
                delay: index * 0.08,
            },
        },
    };

    return (
        <motion.div
            variants={itemVariants}
            whileHover={{ x: 4 }}
            transition={{ duration: 0.2 }}
            className="group relative"
        >
            <div className="flex items-center gap-6 p-4 rounded-xl bg-content1/50 hover:bg-content1 border border-transparent hover:border-divider/50 transition-all duration-300 backdrop-blur-sm">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                <div className="relative flex items-center gap-6 w-full">
                    {/* Enhanced Thumbnail */}
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.2 }}
                        className="flex-shrink-0"
                    >
                        <div className="relative">
                            <Avatar
                                src={flowChart.thumbnail.url}
                                size="lg"
                                className="w-20 h-20 rounded-2xl border-2 border-divider/50"
                                fallback={
                                    <div className="w-full h-full bg-gradient-to-br from-primary/10 via-secondary/10 to-success/10 dark:from-primary/20 dark:via-secondary/20 dark:to-success/20 flex items-center justify-center rounded-2xl">
                                        <span className="text-3xl">📊</span>
                                    </div>
                                }
                            />
                            {/* Favorite indicator on thumbnail */}
                            {optimisticFavorite && (
                                <motion.div
                                    initial={{ scale: 0, rotate: -180 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 200,
                                        delay: 0.2
                                    }}
                                    className="absolute -top-1 -right-1 bg-warning text-warning-foreground rounded-full p-1 shadow-lg"
                                >
                                    <Star size={12} className="fill-current" />
                                </motion.div>
                            )}
                        </div>
                    </motion.div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-3">
                            <div className="min-w-0 flex-1">
                                <motion.h3
                                    className="font-semibold text-foreground text-xl mb-1 truncate group-hover:text-primary transition-colors duration-200"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.1 }}
                                >
                                    {flowChart.title}
                                </motion.h3>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                                {/* Quick Actions */}
                                <motion.div
                                    className="hidden sm:flex items-center gap-1"
                                    initial={{ x: 20, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: 0.3 }}
                                >
                                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="flat"
                                            color={optimisticFavorite ? 'warning' : 'default'}
                                            onPress={handleFavoriteToggle}
                                            isLoading={isFavoriteLoading}
                                            className={`transition-all duration-200 ${optimisticFavorite
                                                ? 'bg-warning/10 hover:bg-warning/20 text-warning'
                                                : 'hover:bg-default-100'
                                                }`}
                                        >
                                            <Star size={16} fill={optimisticFavorite ? 'currentColor' : 'none'} />
                                        </Button>
                                    </motion.div>

                                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="flat"
                                            color="primary"
                                            onPress={() => onView(flowChart)}
                                            className="hover:bg-primary/10"
                                        >
                                            <Eye size={16} />
                                        </Button>
                                    </motion.div>

                                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="flat"
                                            color="success"
                                            onPress={() => onEdit(flowChart)}
                                            className="hover:bg-success/10"
                                        >
                                            <Edit size={16} />
                                        </Button>
                                    </motion.div>

                                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                        <Button
                                            isIconOnly
                                            size="sm"
                                            variant="flat"
                                            color="danger"
                                            onPress={() => onDelete(flowChart.id)}
                                            className="hover:bg-danger/10"
                                        >
                                            <Trash2 size={16} />
                                        </Button>
                                    </motion.div>
                                </motion.div>

                                {/* Mobile Dropdown */}
                                <div className="sm:hidden">
                                    <Dropdown>
                                        <DropdownTrigger>
                                            <Button
                                                isIconOnly
                                                size="sm"
                                                variant="flat"
                                                className="hover:bg-default-100"
                                            >
                                                <MoreVertical size={16} />
                                            </Button>
                                        </DropdownTrigger>
                                        <DropdownMenu aria-label="Actions">
                                            <DropdownItem
                                                key="favorite"
                                                startContent={<Star size={16} fill={optimisticFavorite ? 'currentColor' : 'none'} />}
                                                onPress={handleFavoriteToggle}
                                                className={optimisticFavorite ? 'text-warning' : ''}
                                            >
                                                {optimisticFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                                            </DropdownItem>
                                            <DropdownItem
                                                key="view"
                                                startContent={<Eye size={16} />}
                                                onPress={() => onView(flowChart)}
                                            >
                                                Quick View
                                            </DropdownItem>
                                            <DropdownItem
                                                key="edit"
                                                startContent={<Edit size={16} />}
                                                onPress={() => onEdit(flowChart)}
                                            >
                                                Edit
                                            </DropdownItem>
                                            <DropdownItem
                                                key="delete"
                                                className="text-danger"
                                                color="danger"
                                                startContent={<Trash2 size={16} />}
                                                onPress={() => onDelete(flowChart.id)}
                                            >
                                                Delete
                                            </DropdownItem>
                                        </DropdownMenu>
                                    </Dropdown>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <motion.p
                            className="text-default-500 text-sm mb-4 line-clamp-2 leading-relaxed"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                        >
                            {flowChart.description || "No description provided"}
                        </motion.p>

                        {/* Tags and Meta */}
                        <div className="flex items-center justify-between gap-4">
                            {/* Tags */}
                            <motion.div
                                className="flex flex-wrap gap-2 flex-1"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                {flowChart?.tags?.slice(0, 3).map((tag: string, tagIndex: number) => (
                                    <motion.div
                                        key={tagIndex}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.4 + tagIndex * 0.1 }}
                                    >
                                        <Chip
                                            size="sm"
                                            variant="flat"
                                            color="primary"
                                            startContent={<Tag size={10} />}
                                            className="text-xs font-medium"
                                        >
                                            {tag}
                                        </Chip>
                                    </motion.div>
                                ))}
                                {flowChart?.tags?.length > 3 && (
                                    <Chip
                                        size="sm"
                                        variant="flat"
                                        color="default"
                                        className="text-xs font-medium"
                                    >
                                        +{flowChart?.tags?.length - 3} more
                                    </Chip>
                                )}
                            </motion.div>

                            {/* Date */}
                            <motion.div
                                className="flex items-center gap-2 text-xs text-default-400 flex-shrink-0 bg-default-50 dark:bg-default-100/50 px-3 py-1.5 rounded-full"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                            >
                                <Calendar size={12} className="text-default-300" />
                                <span className="hidden sm:inline font-medium">Modified</span>
                                <span className="font-medium">{formatDateTime(flowChart.updatedAt)}</span>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const FlowChartsList: React.FC<FlowChartsListProps> = ({
    flowCharts,
    onView,
    onEdit,
    onDelete,
    onToggleFavorite,
}) => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.08,
                delayChildren: 0.2,
            },
        },
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
        >
            {flowCharts.map((flowChart, index) => (
                <FlowChartListItem
                    key={flowChart.id}
                    flowChart={flowChart}
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onToggleFavorite={onToggleFavorite}
                    index={index}
                />
            ))}
        </motion.div>
    );
};

export default FlowChartsList;
