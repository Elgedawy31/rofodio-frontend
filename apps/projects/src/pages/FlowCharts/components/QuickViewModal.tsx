import React from 'react';
import { Edit, Calendar, Tag, Star, FileText, Clock } from 'lucide-react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from '@heroui/modal';
import { Button } from '@heroui/button';
import { Chip } from '@heroui/chip';
import { Divider } from '@heroui/divider';
import { Card, CardBody } from '@heroui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { QuickViewModalProps } from '../../../types/flowchart.type';
import { formatDateTime } from './FlowChartCard';

const QuickViewModal: React.FC<QuickViewModalProps> = ({
    flowChart,
    isOpen,
    onClose,
    onEdit,
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <Modal
                    isOpen={isOpen}
                    onClose={onClose}
                    size="4xl"
                    scrollBehavior="inside"
                    classNames={{
                        backdrop: "bg-black/50 backdrop-blur-sm",
                        base: "bg-background border border-divider shadow-2xl",
                        header: "border-b border-divider bg-background/95 backdrop-blur-md",
                        footer: "border-t border-divider bg-background/95 backdrop-blur-md",
                        closeButton: "hover:bg-default-100 active:bg-default-200 transition-colors",
                    }}
                    motionProps={{
                        variants: {
                            enter: {
                                y: 0,
                                opacity: 1,
                                scale: 1,
                                transition: {
                                    duration: 0.4,
                                    ease: [0.4, 0, 0.2, 1],
                                },
                            },
                            exit: {
                                y: -20,
                                opacity: 0,
                                scale: 0.95,
                                transition: {
                                    duration: 0.3,
                                    ease: [0.4, 0, 1, 1],
                                },
                            },
                        }
                    }}
                >
                    <ModalContent>
                        {(onClose) => (
                            <>
                                <ModalHeader className="flex flex-col gap-1 px-6 py-4">
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1, duration: 0.3 }}
                                        className="flex items-center justify-between w-full"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                                <FileText size={20} />
                                            </div>
                                            <div>
                                                <h2 className="text-xl font-semibold text-foreground">
                                                    {flowChart.title}
                                                </h2>
                                                <p className="text-sm text-default-500">
                                                    Flowchart Details
                                                </p>
                                            </div>
                                        </div>
                                        {flowChart.isFavorite && (
                                            <motion.div
                                                initial={{ scale: 0, rotate: -180 }}
                                                animate={{ scale: 1, rotate: 0 }}
                                                transition={{
                                                    delay: 0.3,
                                                    type: "spring",
                                                    stiffness: 200,
                                                    damping: 15
                                                }}
                                                className="p-2 rounded-full bg-warning/10"
                                            >
                                                <Star
                                                    size={18}
                                                    className="text-warning fill-current"
                                                />
                                            </motion.div>
                                        )}
                                    </motion.div>
                                </ModalHeader>

                                <ModalBody className="px-6 py-4">
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2, duration: 0.4 }}
                                        className="space-y-6"
                                    >
                                        {/* Description Card */}
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3, duration: 0.4 }}
                                        >
                                            <Card className="bg-default-50 dark:bg-default-100/50 border-none shadow-sm">
                                                <CardBody className="p-4">
                                                    <div className="flex items-start gap-3">
                                                        <div className="p-1.5 rounded-md bg-default-200/50 text-default-600 mt-0.5">
                                                            <FileText size={14} />
                                                        </div>
                                                        <div className="flex-1">
                                                            <h3 className="text-sm font-medium text-foreground mb-2">
                                                                Description
                                                            </h3>
                                                            <p className="text-default-700 leading-relaxed">
                                                                {flowChart.description || "No description provided"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </CardBody>
                                            </Card>
                                        </motion.div>

                                        {/* Flowchart Preview */}
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: 0.4, duration: 0.4 }}
                                            className="relative"
                                        >
                                            <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                                                <div className="p-1 rounded bg-primary/10 text-primary">
                                                    <FileText size={12} />
                                                </div>
                                                Preview
                                            </h3>
                                            <Card className="overflow-hidden border border-divider shadow-sm">
                                                <div className="aspect-video bg-gradient-to-br from-primary/5 via-secondary/5 to-success/5 dark:from-primary/10 dark:via-secondary/10 dark:to-success/10 relative max-h-96">
                                                    {flowChart.thumbnail?.url ? (
                                                        <motion.img
                                                            src={flowChart.thumbnail.url}
                                                            alt={flowChart.title}
                                                            className="w-full h-full object-contain"
                                                            initial={{ opacity: 0, scale: 1.1 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            transition={{ delay: 0.5, duration: 0.5 }}
                                                            onError={(e) => {
                                                                const target = e.currentTarget;
                                                                target.style.display = 'none';
                                                                const placeholder = target.nextElementSibling as HTMLElement;
                                                                if (placeholder) {
                                                                    placeholder.style.display = 'flex';
                                                                }
                                                            }}
                                                        />
                                                    ) : null}
                                                    <motion.div
                                                        className="absolute inset-0 flex items-center justify-center text-default-400"
                                                        style={{ display: flowChart.thumbnail?.url ? 'none' : 'flex' }}
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        transition={{ delay: 0.5, duration: 0.3 }}
                                                    >
                                                        <div className="text-center">
                                                            <motion.div
                                                                className="text-4xl mb-3"
                                                                animate={{
                                                                    rotate: [0, 5, -5, 0],
                                                                    scale: [1, 1.05, 1]
                                                                }}
                                                                transition={{
                                                                    duration: 2,
                                                                    repeat: Infinity,
                                                                    repeatType: "reverse"
                                                                }}
                                                            >
                                                                📊
                                                            </motion.div>
                                                            <div className="text-base font-medium text-default-600">
                                                                Flowchart Preview
                                                            </div>
                                                            <div className="text-sm text-default-400 mt-1">
                                                                No preview available
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                </div>
                                            </Card>
                                        </motion.div>

                                        <Divider className="my-6" />

                                        {/* Metadata Grid */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Tags */}
                                            <motion.div
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.6, duration: 0.4 }}
                                            >
                                                <Card className="h-full bg-default-50 dark:bg-default-100/50 border-none shadow-sm">
                                                    <CardBody className="p-4">
                                                        <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                                                            <div className="p-1 rounded bg-secondary/10 text-secondary">
                                                                <Tag size={12} />
                                                            </div>
                                                            Tags
                                                        </h3>
                                                        <div className="flex flex-wrap gap-2">
                                                            {flowChart?.tags?.length > 0 ? (
                                                                flowChart.tags.map((tag, index) => (
                                                                    <motion.div
                                                                        key={index}
                                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                                        animate={{ opacity: 1, scale: 1 }}
                                                                        transition={{
                                                                            delay: 0.7 + index * 0.1,
                                                                            duration: 0.3,
                                                                            type: "spring",
                                                                            stiffness: 200
                                                                        }}
                                                                    >
                                                                        <Chip
                                                                            size="sm"
                                                                            variant="flat"
                                                                            color="secondary"
                                                                            className="text-xs"
                                                                            startContent={<Tag size={10} />}
                                                                        >
                                                                            {tag}
                                                                        </Chip>
                                                                    </motion.div>
                                                                ))
                                                            ) : (
                                                                <span className="text-default-400 text-sm italic">
                                                                    No tags assigned
                                                                </span>
                                                            )}
                                                        </div>
                                                    </CardBody>
                                                </Card>
                                            </motion.div>

                                            {/* Last Modified */}
                                            <motion.div
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.8, duration: 0.4 }}
                                            >
                                                <Card className="h-full bg-default-50 dark:bg-default-100/50 border-none shadow-sm">
                                                    <CardBody className="p-4">
                                                        <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                                                            <div className="p-1 rounded bg-success/10 text-success">
                                                                <Clock size={12} />
                                                            </div>
                                                            Last Modified
                                                        </h3>
                                                        <div className="flex items-center gap-2">
                                                            <Calendar size={14} className="text-default-400" />
                                                            <p className="text-default-700 text-sm">
                                                                {formatDateTime(flowChart.updatedAt)}
                                                            </p>
                                                        </div>
                                                    </CardBody>
                                                </Card>
                                            </motion.div>
                                        </div>
                                    </motion.div>
                                </ModalBody>

                                <ModalFooter className="px-6 py-4">
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.9, duration: 0.4 }}
                                        className="flex gap-3 w-full justify-end"
                                    >
                                        <Button
                                            variant="light"
                                            onPress={onClose}
                                            className="font-medium"
                                        >
                                            Close
                                        </Button>
                                        <motion.div
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                        >
                                            <Button
                                                color="primary"
                                                startContent={<Edit size={16} />}
                                                onPress={onEdit}
                                                className="font-medium shadow-lg"
                                            >
                                                Edit Flowchart
                                            </Button>
                                        </motion.div>
                                    </motion.div>
                                </ModalFooter>
                            </>
                        )}
                    </ModalContent>
                </Modal>
            )}
        </AnimatePresence>
    );
};

export default QuickViewModal;
