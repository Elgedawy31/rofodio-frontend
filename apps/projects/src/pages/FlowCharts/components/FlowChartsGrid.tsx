import React from 'react';
import { motion } from 'framer-motion';
import FlowChartCard from './FlowChartCard';
import { FlowChartsGridProps } from '../../../types/flowchart.type';

const FlowChartsGrid: React.FC<FlowChartsGridProps> = ({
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
                staggerChildren: 0.1,
                delayChildren: 0.2,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.5,
            },
        },
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-6"
        >
            {flowCharts.map((flowChart) => (
                <motion.div key={flowChart.id} variants={itemVariants}>
                    <FlowChartCard
                        flowChart={flowChart}
                        onView={onView}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onToggleFavorite={onToggleFavorite}
                    />
                </motion.div>
            ))}
        </motion.div>
    );
};

export default FlowChartsGrid;
