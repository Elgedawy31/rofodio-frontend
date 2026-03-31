import React from 'react';
import { Plus, Grid3X3, List } from 'lucide-react';
import { Button, ButtonGroup } from '@heroui/button';
import { motion } from 'framer-motion';
import { FlowChartsHeaderProps } from '../../../types/flowchart.type';

const FlowChartsHeader: React.FC<FlowChartsHeaderProps> = ({
    onCreateNew,
    viewMode,
    onViewModeChange,
}) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
            {/* Title */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <h1 className="text-3xl font-bold text-foreground">
                    My Flowcharts
                </h1>
                <p className="mt-1 text-sm text-default-500">
                    Manage and organize your workflow diagrams
                </p>
            </motion.div>

            {/* Actions */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex items-center gap-3"
            >
                {/* View Mode Toggle */}
                <ButtonGroup variant="bordered" size="sm">
                    <Button
                        isIconOnly
                        variant={viewMode === 'grid' ? 'solid' : 'bordered'}
                        color={viewMode === 'grid' ? 'primary' : 'default'}
                        onPress={() => onViewModeChange('grid')}
                        className="transition-all duration-200"
                    >
                        <Grid3X3 size={18} />
                    </Button>
                    <Button
                        isIconOnly
                        variant={viewMode === 'list' ? 'solid' : 'bordered'}
                        color={viewMode === 'list' ? 'primary' : 'default'}
                        onPress={() => onViewModeChange('list')}
                        className="transition-all duration-200"
                    >
                        <List size={18} />
                    </Button>
                </ButtonGroup>

                {/* Create New Button */}
                <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <Button
                        color="primary"
                        startContent={<Plus size={18} />}
                        onPress={onCreateNew}
                        className="font-medium"
                    >
                        <span className="hidden sm:inline">Create New</span>
                    </Button>
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default FlowChartsHeader;
