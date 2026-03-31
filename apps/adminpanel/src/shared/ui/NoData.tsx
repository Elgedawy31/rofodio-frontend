import React, { useState, useEffect } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Inbox } from 'lucide-react';
import type { LucideProps } from 'lucide-react';

type EmptyStateVariant = 'default' | 'compact' | 'minimal';

interface EmptyStateAction {
  label: string;
  onClick: () => void;
}

interface EmptyStateProps {
  /** Custom icon component from lucide-react */
  icon?: React.ComponentType<LucideProps>;
  /** Title text to display */
  title?: string;
  /** Optional message text */
  message?: string;
  /** Optional action button configuration */
  action?: EmptyStateAction;
  /** Layout variant */
  variant?: EmptyStateVariant;
  /** Additional CSS classes */
  className?: string;
}

const NoDataMsg: React.FC<EmptyStateProps> = ({
  icon: CustomIcon,
  title = 'No Data Available',
  message,
  action,
  variant = 'default',
  className = '',
}) => {
  const controls = useAnimation();
  const [isHovered, setIsHovered] = useState<boolean>(false);

  useEffect(() => {
    controls.start('visible');
  }, [controls]);

  const getVariantStyles = (variant: EmptyStateVariant): string => {
    switch (variant) {
      case 'compact':
        return 'min-h-[120px] py-4';
      case 'minimal':
        return 'min-h-[100px] py-3';
      default:
        return 'min-h-[200px] py-8';
    }
  };

  return (
    <motion.div
      className={`
        relative w-full flex flex-col items-center justify-center
        ${getVariantStyles(variant)}
        ${className}
      `}
      initial="hidden"
      animate="visible"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}>
      {/* Gradient Background */}
      <div className="absolute inset-0" />

      {/* Content Container */}
      <motion.div
        className="relative flex flex-col items-center text-center z-10 px-4"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: {
            opacity: 1,
            y: 0,
            transition: {
              duration: 0.5,
              ease: [0.4, 0, 0.2, 1],
            },
          },
        }}>
        {/* Icon */}
        <motion.div
          className="relative mb-4"
          animate={{
            scale: isHovered ? 1.05 : 1,
            rotate: isHovered ? [0, -10, 10, 0] : 0,
          }}
          transition={{
            duration: 0.6,
            ease: 'easeOut',
          }}>
          <div className="absolute inset-0 bg-primary-500/10 dark:bg-primary-400/10 rounded-full blur-xl" />
          <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-white dark:bg-gray-800 shadow-lg">
            {CustomIcon ? (
              <CustomIcon className="w-8 h-8 text-primary-500 dark:text-primary-400" strokeWidth={1.5} />
            ) : (
              <Inbox className="w-8 h-8 text-primary-500 dark:text-primary-400" strokeWidth={1.5} />
            )}
          </div>
        </motion.div>

        {/* Text Content */}
        <motion.div
          className="max-w-sm space-y-1.5"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1 },
          }}>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">{title}</h3>

          {message && <p className="text-sm text-gray-500 dark:text-gray-400">{message}</p>}

          {action && (
            <motion.button
              onClick={action.onClick}
              className="mt-4 px-4 py-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}>
              {action.label}
            </motion.button>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default NoDataMsg;
