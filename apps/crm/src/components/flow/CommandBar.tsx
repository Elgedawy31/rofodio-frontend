import { Button } from "@heroui/react";
import { COMMAND_CONFIGS, type CommandType } from "@/pages/automation/tabs/procedures/types/commands";
import { Plus, ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from "lucide-react";
import { COMMAND_ICONS } from "./nodes/CommandNode";
import { Tooltip } from "@heroui/react";
import { useRef, useState, useEffect } from "react";

export type CommandBarOrientation = "horizontal" | "vertical";
export type CommandBarPosition = "top" | "bottom" | "left" | "right";

interface CommandBarProps {
  onSelect: (command: CommandType) => void;
  orientation?: CommandBarOrientation;
  position?: CommandBarPosition;
  canvasHeight?: number; // New prop to receive canvas height
}

export function CommandBar({
  onSelect,
  orientation = "horizontal",
  position = "bottom",
  canvasHeight = 800, // Default canvas height if not provided
}: CommandBarProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showStartScroll, setShowStartScroll] = useState(false);
  const [showEndScroll, setShowEndScroll] = useState(false);

  const isHorizontal = orientation === "horizontal";

  // Calculate 80% of canvas height for vertical orientation
  const verticalHeight = Math.floor(canvasHeight * 0.8);

  // Check if scrolling indicators should be shown
  const checkScrollPosition = () => {
    if (!scrollContainerRef.current) return;

    if (isHorizontal) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowStartScroll(scrollLeft > 0);
      setShowEndScroll(scrollLeft < scrollWidth - clientWidth - 10); // 10px buffer
    } else {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      setShowStartScroll(scrollTop > 0);
      setShowEndScroll(scrollTop < scrollHeight - clientHeight - 10); // 10px buffer
    }
  };

  // Scroll in the appropriate direction
  const scroll = (direction: "start" | "end") => {
    if (!scrollContainerRef.current) return;

    const scrollAmount = 200; // Adjust as needed

    if (isHorizontal) {
      const newScrollLeft =
        direction === "start"
          ? scrollContainerRef.current.scrollLeft - scrollAmount
          : scrollContainerRef.current.scrollLeft + scrollAmount;

      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });
    } else {
      const newScrollTop =
        direction === "start"
          ? scrollContainerRef.current.scrollTop - scrollAmount
          : scrollContainerRef.current.scrollTop + scrollAmount;

      scrollContainerRef.current.scrollTo({
        top: newScrollTop,
        behavior: "smooth",
      });
    }
  };

  // Check scroll position on mount and resize
  useEffect(() => {
    checkScrollPosition();
    window.addEventListener("resize", checkScrollPosition);
    return () => window.removeEventListener("resize", checkScrollPosition);
  }, []);

  // Get position classes based on orientation and position
  const getPositionClasses = () => {
    switch (position) {
      case "top":
        return "top-0 left-1/2 -translate-x-1/2";
      case "bottom":
        return "bottom-4 left-1/2 -translate-x-1/2";
      case "left":
        return "left-4 top-5";
      case "right":
        return "right-4 top-1/2 -translate-y-1/2";
      default:
        return "bottom-4 left-1/2 -translate-x-1/2";
    }
  };

  // Get width/height classes based on orientation
  const getSizeClasses = () => {
    if (isHorizontal) {
      return "max-w-[90vw] sm:max-w-[80vw] md:max-w-[70vw]";
    } else {
      // For vertical orientation, we'll use style prop instead of classes
      return "";
    }
  };

  // Get scroll button positions based on orientation and position
  const getScrollButtonClasses = (direction: "start" | "end") => {
    if (isHorizontal) {
      return direction === "start" ? "left-0 top-1/2 -translate-y-1/2" : "right-0 top-1/2 -translate-y-1/2";
    } else {
      return direction === "start" ? "top-0 left-1/2 -translate-x-1/2" : "bottom-0 left-1/2 -translate-x-1/2";
    }
  };

  // Get scroll container classes based on orientation
  const getScrollContainerClasses = () => {
    if (isHorizontal) {
      return "overflow-x-auto flex-row items-center px-6";
    } else {
      return "overflow-y-auto flex-col items-center py-6 h-full";
    }
  };

  // Get scroll snap classes based on orientation
  const getScrollSnapClasses = () => {
    if (isHorizontal) {
      return "snap-x";
    } else {
      return "snap-y";
    }
  };

  // Get scroll chevron icons based on orientation
  const getScrollChevron = (direction: "start" | "end") => {
    if (isHorizontal) {
      return direction === "start" ? <ChevronLeft size={16} /> : <ChevronRight size={16} />;
    } else {
      return direction === "start" ? <ChevronUp size={16} /> : <ChevronDown size={16} />;
    }
  };

  // Get tooltip placement based on orientation and position
  const getTooltipPlacement = () => {
    if (isHorizontal) {
      return position === "bottom" ? "top" : "bottom";
    } else {
      return position === "right" ? "left" : "right";
    }
  };

  // Get container padding based on orientation
  const getContainerPadding = () => {
    if (isHorizontal) {
      return "px-2 py-3";
    } else {
      return "px-3 py-2";
    }
  };

  // Get container style for height/width
  const getContainerStyle = () => {
    if (!isHorizontal) {
      return { height: `${verticalHeight}px` };
    }
    return {};
  };

  return (
    <div className={`absolute z-50 ${getPositionClasses()} ${getSizeClasses()}`} style={getContainerStyle()}>
      <div
        className={`backdrop-blur-lg bg-background/40 dark:bg-background/10 border border-white/10 dark:border-white/5 rounded-2xl shadow-lg dark:shadow-black/20 ${getContainerPadding()} relative h-full`}>
        {/* Start scroll button */}
        {showStartScroll && (
          <Button
            isIconOnly
            variant="light"
            className={`absolute ${getScrollButtonClasses(
              "start"
            )} z-10 h-8 min-w-8 bg-background/80 backdrop-blur-md rounded-full shadow-md`}
            onPress={() => scroll("start")}>
            {getScrollChevron("start")}
          </Button>
        )}

        {/* End scroll button */}
        {showEndScroll && (
          <Button
            isIconOnly
            variant="light"
            className={`absolute ${getScrollButtonClasses(
              "end"
            )} z-10 h-8 min-w-8 bg-background/80 backdrop-blur-md rounded-full shadow-md`}
            onPress={() => scroll("end")}>
            {getScrollChevron("end")}
          </Button>
        )}

        {/* Scrollable content */}
        <div
          ref={scrollContainerRef}
          className={`flex ${getScrollContainerClasses()} gap-2 ${getScrollSnapClasses()} snap-mandatory no-scrollbar scroll-smooth`}
          onScroll={checkScrollPosition}>
          {Object.entries(COMMAND_CONFIGS).map(([type, config]) => (
            <Tooltip
              key={type}
              content={config.label}
              placement={getTooltipPlacement()}
              delay={300}
              closeDelay={100}
              classNames={{
                content: [
                  "py-1.5 px-3",
                  "text-xs font-medium",
                  "bg-background/10 backdrop-blur-md",
                  "text-foreground/90",
                  "rounded-full",
                  "shadow-sm border border-content2/10",
                  "transition-all duration-200",
                ],
                base: "animate-fadeIn-fast",
              }}
              offset={6}>
              <Button
                isIconOnly
                variant="light"
                size="sm"
                className="rounded-full w-9 h-9 hover:scale-110 hover:bg-default-100/50 dark:hover:bg-default-200/20 
                transition-all duration-200 text-foreground/80 hover:text-foreground shadow-none dark:shadow-zinc-900/30
                snap-center flex-shrink-0 dark:text-white"
                onPress={() => onSelect(type as CommandType)}>
                {COMMAND_ICONS[type as CommandType] || <Plus size={20} />}
              </Button>
            </Tooltip>
          ))}
        </div>
      </div>
    </div>
  );
}
