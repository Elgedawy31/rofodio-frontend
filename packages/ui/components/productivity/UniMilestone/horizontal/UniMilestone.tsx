import React, { useCallback, useMemo, useState, useEffect, useRef } from "react";

import MilestoneStep from "./MilestoneStep";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import { motion, AnimatePresence } from "framer-motion";

interface StepImg {
  url: string;
  name: string;
  size: number;
}

interface Step {
  id?: string;
  order: number;
  label: string;
  optional?: boolean;
  style: {
    icon: string;
    bgColor: string;
    color: string;
  };
  flagToAdd?: string;
  flagToRemove?: string;
  tagToAdd?: string;
  tagToRemove?: string;
  completed?: boolean;
  // UI-specific fields (not in schema but needed for display)
  shortName?: string;
  image?: StepImg | null;
  date?: string;
  activeView?: "image" | "icon";
}
interface UniMilestoneProps {
  steps: Step[];
  currentStep?: number;
  onStepClick?: (step: Step) => void;
  onStepsReorder?: (reorderedSteps: Step[]) => void;
  isMobile: boolean;
  isTablet: boolean;
}

const UniMilestone: React.FC<UniMilestoneProps> = ({ steps, currentStep = 0, onStepClick, onStepsReorder, isMobile, isTablet }) => {

  const stepsPerView = useMemo(() => {
    if (isMobile) return 2;
    if (isTablet) return 3;
    return 5;
  }, [isMobile, isTablet]);

  // Sort steps by order for display
  const sortedSteps = useMemo(() => [...steps].sort((a, b) => a.order - b.order), [steps]);

  // Calculate step width (128px is the width of each step)
  const containerWidth = useMemo(() => `${stepsPerView * 128}px`, [stepsPerView]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);

  // Dragging state
  const [isDragging, setIsDragging] = useState(false);
  const dragStartIndex = useRef<number | null>(null);
  const stepWidth = 128; // Width of each step container

  // Calculate total pages
  const totalPages = useMemo(() => Math.ceil(sortedSteps.length / stepsPerView), [sortedSteps.length, stepsPerView]);

  // Get visible steps for current page
  const visibleSteps = useMemo(() => {
    const start = currentPage * stepsPerView;
    return sortedSteps.slice(start, start + stepsPerView);
  }, [sortedSteps, currentPage, stepsPerView]);

  // Navigation handlers
  const handlePrevious = useCallback(() => {
    if (!isDragging) {
      setCurrentPage((prev) => Math.max(0, prev - 1));
    }
  }, [isDragging]);

  const handleNext = useCallback(() => {
    if (!isDragging) {
      setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1));
    }
  }, [totalPages, isDragging]);

  // Auto-adjust current page when screen size changes
  useEffect(() => {
    const maxPage = Math.max(0, totalPages - 1);
    setCurrentPage((prev) => Math.min(prev, maxPage));
  }, [totalPages]);

  // Add drag navigation timer ref
  const dragNavTimer = useRef<NodeJS.Timeout | null>(null);
  const dragPosition = useRef<{ x: number; direction: "left" | "right" | null }>({ x: 0, direction: null });

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (dragNavTimer.current) {
        clearInterval(dragNavTimer.current);
      }
    };
  }, []);

  const handleDragStart = (index: number) => {
    setIsDragging(true);
    dragStartIndex.current = index + currentPage * stepsPerView;

    // Start checking for navigation needs
    dragNavTimer.current = setInterval(() => {
      const direction = dragPosition.current.direction;
      if (direction === "right" && canGoNext) {
        handleNext();
      } else if (direction === "left" && canGoPrevious) {
        handlePrevious();
      }
    }, 750); // Check every 750ms for smoother navigation
  };

  const handleDrag = (event: any, info: any) => {
    const containerRect = event.target.parentElement.getBoundingClientRect();
    const dragX = info.point.x;

    // Calculate distances from edges
    const distanceFromRight = containerRect.right - dragX;
    const distanceFromLeft = dragX - containerRect.left;

    // Update drag position and direction
    dragPosition.current = {
      x: dragX,
      direction: distanceFromRight < 50 ? "right" : distanceFromLeft < 50 ? "left" : null,
    };
  };

  const handleDragEnd = (event: any, info: any, index: number) => {
    setIsDragging(false);
    if (dragStartIndex.current === null) return;

    // Clear navigation timer
    if (dragNavTimer.current) {
      clearInterval(dragNavTimer.current);
      dragNavTimer.current = null;
    }

    const currentIndex = index + currentPage * stepsPerView;
    const moveDistance = info.offset.x;
    const moveSteps = Math.round(moveDistance / stepWidth);

    if (moveSteps !== 0) {
      const targetIndex = Math.max(0, Math.min(sortedSteps.length - 1, currentIndex + moveSteps));

      // Create new array with swapped order values
      const newSteps = steps.map((step: Step) => {
        if (step.id === sortedSteps[currentIndex].id) {
          return { ...step, order: sortedSteps[targetIndex].order };
        }
        if (step.id === sortedSteps[targetIndex].id) {
          return { ...step, order: sortedSteps[currentIndex].order };
        }
        return step;
      });

      onStepsReorder?.(newSteps);
    }

    dragStartIndex.current = null;
    dragPosition.current = { x: 0, direction: null };
  };

  // Memoize whether navigation buttons should be disabled
  const canGoPrevious = currentPage > 0;
  const canGoNext = currentPage < totalPages - 1;

  return (
    <div className="w-full flex flex-col items-center py-8">
      <div className="relative" style={{ width: containerWidth }}>
        {/* Navigation Buttons */}
        <button
          onClick={handlePrevious}
          disabled={!canGoPrevious || isDragging}
          className={`absolute -left-8 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center transition-colors
                        ${canGoPrevious && !isDragging
              ? "text-gray-400 hover:text-gray-600 cursor-pointer"
              : "text-gray-200 cursor-not-allowed"
            }`}
          aria-label="Previous">
          <BsChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={handleNext}
          disabled={!canGoNext || isDragging}
          className={`absolute -right-8 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center transition-colors
                        ${canGoNext && !isDragging
              ? "text-gray-400 hover:text-gray-600 cursor-pointer"
              : "text-gray-200 cursor-not-allowed"
            }`}
          aria-label="Next">
          <BsChevronRight className="w-5 h-5" />
        </button>

        {/* Steps Container */}
        <motion.div className="relative overflow-hidden" style={{ width: containerWidth }} initial={false}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              className="flex"
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}>
              {visibleSteps.map((step, index) => (
                <div
                  key={step.id}
                  className={`relative ${index % 2 === 0 ? "translate-y-0" : "translate-y-12"}`}
                  onClick={() => !isDragging && onStepClick?.(step)}
                  style={{ cursor: isDragging ? "grabbing" : "pointer" }}>
                  <MilestoneStep
                    step={step}
                    index={index}
                    isActive={currentStep === index + currentPage * stepsPerView}
                    onDragStart={() => handleDragStart(index)}
                    onDrag={handleDrag}
                    onDragEnd={(e, info) => handleDragEnd(e, info, index)}
                  />
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Optional: Pagination Dots */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                onClick={() => !isDragging && setCurrentPage(index)}
                className={`w-2 h-2 rounded-full transition-colors ${currentPage === index ? "bg-primary-600" : "bg-gray-200 hover:bg-gray-300"
                  } ${isDragging ? "cursor-not-allowed" : ""}`}
                disabled={isDragging}
                aria-label={`Go to page ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(UniMilestone);
