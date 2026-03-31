import React, { ReactNode } from 'react';
import { AnimatePresence, motion } from "framer-motion";

interface EditTaskTabContentProps {
    activeTab: string;
    tabId: string;
    children: ReactNode;
}

const EditTaskTabContent: React.FC<EditTaskTabContentProps> = ({ activeTab, tabId, children }) => {
    return (
        <AnimatePresence mode="wait">
            {activeTab === tabId && (
                <motion.div
                    key={tabId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    {children}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default EditTaskTabContent;