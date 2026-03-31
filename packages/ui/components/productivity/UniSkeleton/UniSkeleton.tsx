import React from "react";
import { twMerge } from "tailwind-merge";

interface SkeletonProps {
    className?: string;
    height?: string;
    width?: string;
    rounded?: boolean;
    animate?: boolean;
}

const UniSkeleton = ({ className = "", height, width, rounded = false, animate = true }: SkeletonProps) => {
    const baseStyles = "bg-gradient-to-r from-slate-100 to-gray-50 dark:from-gray-800 dark:to-gray-700";
    const animationStyles = animate ? "animate-pulse" : "";
    const roundedStyles = rounded ? "rounded-lg" : "rounded";

    return (
        <div
            className={twMerge(baseStyles, animationStyles, roundedStyles, className)}
            style={{
                height: height,
                width: width,
            }}
        />
    );
};

/**
 * UniSkeleton.Text - Specialized component for text skeleton
 */
UniSkeleton.Text = function SkeletonText({ width = "100%", className, ...props }: Omit<SkeletonProps, "variant">) {
    return <UniSkeleton width={width} className={twMerge("my-1", className)} {...props} />;
};

/**
 * UniSkeleton.Circle - Specialized component for circle skeleton
 */
UniSkeleton.Circle = function SkeletonCircle({
    size,
    className,
    ...props
}: Omit<SkeletonProps, "width" | "height"> & { size?: string }) {
    return <UniSkeleton width={size || "3rem"} height={size || "3rem"} className={className} {...props} />;
};

/**
 * UniSkeleton.Card - Composite skeleton for card layouts
 */
UniSkeleton.Card = function SkeletonCard({ className, ...props }: Omit<SkeletonProps, "width" | "height">) {
    return (
        <div className={twMerge("flex flex-col space-y-3", className)} {...props}>
            <UniSkeleton rounded height="200px" />
            <UniSkeleton width="100%" />
            <UniSkeleton width="80%" />
            <UniSkeleton width="60%" />
        </div>
    );
};

export default UniSkeleton;
