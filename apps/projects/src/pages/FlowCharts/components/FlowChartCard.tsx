import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, Star, Calendar, Tag } from 'lucide-react';
import { Card, CardBody, CardFooter } from '@heroui/card';
import { Button } from '@heroui/button';
import { Chip } from '@heroui/chip';
import { motion, AnimatePresence } from 'framer-motion';
import { FlowChartCardProps } from '../../../types/flowchart.type';

export const formatDateTime = (date: Date | string) => {
    try {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        if (isNaN(dateObj.getTime())) {
            return 'Invalid date';
        }
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        }).format(dateObj);
    } catch (error) {
        return 'Invalid date';
    }
};
const FlowChartCard: React.FC<FlowChartCardProps> = ({
    flowChart,
    onView,
    onEdit,
    onDelete,
    onToggleFavorite,
}) => {
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Optimistic favorite state
    const [optimisticFavorite, setOptimisticFavorite] = useState(flowChart.isFavorite);
    const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);

    // Update optimistic state when flowChart prop changes
    useEffect(() => {
        setOptimisticFavorite(flowChart.isFavorite);
    }, [flowChart.isFavorite]);

    useEffect(() => {
        if (isDeleteOpen) {
            setIsDeleting(true);
            onDelete(flowChart.id)
        }
    }, [isDeleteOpen])

    // Handle optimistic favorite toggle
    const handleFavoriteToggle = async (e?: React.MouseEvent) => {
        if (e) {
            e.stopPropagation();
        }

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

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
        >
            <Card className="group relative overflow-hidden border-divider bg-content1 hover:shadow-xl hover:shadow-primary/10 dark:hover:shadow-primary/20 transition-all duration-300 hover:border-primary/20">
                {/* Thumbnail */}
                <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-content2 to-content3 dark:from-content2 dark:to-content3">
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-success/5 dark:from-primary/10 dark:via-secondary/10 dark:to-success/10"
                        initial={{ scale: 1 }}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.3 }}
                    >
                        <img
                            src={flowChart.thumbnail.url}
                            alt={flowChart.title}
                            className="w-full h-full object-contain p-4"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    </motion.div>
                    {/*  */}


                    {/* Favorite Button */}
                    <motion.div
                        className="absolute top-3 right-3 z-10"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <Button
                            isIconOnly
                            size="sm"
                            variant={optimisticFavorite ? 'solid' : 'flat'}
                            color={optimisticFavorite ? 'warning' : 'default'}
                            onClick={handleFavoriteToggle}
                            isLoading={isFavoriteLoading}
                            className={`backdrop-blur-md transition-all duration-200 ${optimisticFavorite
                                ? 'bg-warning/90 text-warning-foreground shadow-lg'
                                : 'bg-background/80 hover:bg-background/90 border-divider'
                                }`}
                        >
                            <Star size={14} fill={optimisticFavorite ? 'currentColor' : 'none'} />
                        </Button>
                    </motion.div>

                    {/* Hover Actions */}
                    <AnimatePresence>
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm"
                            initial={{ opacity: 0 }}
                            whileHover={{ opacity: 1 }}
                        >
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <Button
                                    isIconOnly
                                    size="md"
                                    variant="shadow"
                                    color="primary"
                                    onPress={() => onView(flowChart)}
                                    className="shadow-lg"
                                >
                                    <Eye size={18} />
                                </Button>
                            </motion.div>
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <Button
                                    isIconOnly
                                    size="md"
                                    variant="shadow"
                                    color="success"
                                    onPress={() => onEdit(flowChart)}
                                    className="shadow-lg"
                                >
                                    <Edit size={18} />
                                </Button>
                            </motion.div>
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.4, type: "spring", stiffness: 300 }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <Button
                                    isIconOnly
                                    size="md"
                                    variant="shadow"
                                    color="danger"
                                    onPress={() => setIsDeleteOpen(true)}
                                    className="shadow-lg"
                                >
                                    <Trash2 size={18} />
                                </Button>
                            </motion.div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Content */}
                <CardBody className="p-5 space-y-3">
                    <motion.h3
                        className="font-semibold text-foreground text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors duration-200"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        {flowChart.title}
                    </motion.h3>

                    <motion.p
                        className="text-default-500 text-sm line-clamp-2 leading-relaxed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        {flowChart.description || "No description provided"}
                    </motion.p>

                    {/* Tags */}
                    {flowChart?.tags?.length > 0 && (
                        <motion.div
                            className="flex flex-wrap gap-1.5"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            {flowChart?.tags?.slice(0, 2).map((tag, index) => (
                                <Chip
                                    key={index}
                                    size="sm"
                                    variant="flat"
                                    color="primary"
                                    startContent={<Tag size={10} />}
                                    className="text-xs font-medium"
                                >
                                    {tag}
                                </Chip>
                            ))}
                            {flowChart?.tags?.length > 2 && (
                                <Chip
                                    size="sm"
                                    variant="flat"
                                    color="default"
                                    className="text-xs font-medium"
                                >
                                    +{flowChart?.tags?.length - 2} more
                                </Chip>
                            )}
                        </motion.div>
                    )}
                </CardBody>

                <CardFooter className="py-2 px-5 border-t border-divider/50 border-slate-200 dark:border-slate-800">
                    <motion.div
                        className="flex items-center gap-2 text-xs text-default-400"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <div className="flex items-center gap-1">
                            <Calendar size={12} className="text-default-300" />
                            <span>Modified {formatDateTime(flowChart.updatedAt)}</span>
                        </div>
                    </motion.div>
                </CardFooter>
            </Card>

            {/* Delete Modal */}
            {/* <DeleteModal
                isOpen={isDeleteOpen}
                onOpenChange={setIsDeleteOpen}
                onClose={() => {
                    setIsDeleteOpen(false);
                }}
                deleteHandler={handleDelete}
                isPending={isDeleting}
                deleteMessage={`Are you sure you want to delete flowchartss "${flowChart.title}"?`}
            /> */}
        </motion.div>
    );
};

export default FlowChartCard;
