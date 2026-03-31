import React from 'react';
import { twMerge } from "tailwind-merge";
import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const designTokens = {
  colors: {
    mainBackground: "#1B1D2A",
    mainContainer: "#2C2F3A",
    bodyText: "#C2C2C3",
    border: "#474747",
    title: "#FFFFFF",
    sideNavBar: "#2C2F3A",
    mainActions: "#551898",
    text: "#FFFFFF",
    text2: "#9CA3AF",
    bgCustomer: "#1F2937",
    green: "#22C55E",
    yellow: "#F59E0B",
    red: "#EF4444",
  },
  // Typography scale
  typography: {
    fontSizes: {
      title1: "1.5rem", // 24px
      title2: "1.25rem", // 20px
      body1: "1rem", // 16px
      label: "0.875rem", // 14px
      xs: "0.75rem", // 12px
      sm: "0.875rem", // 14px
      md: "1rem", // 16px
      lg: "1.125rem", // 18px
      xl: "1.25rem", // 20px
      "2xl": "1.5rem", // 24px
    },
    fontWeights: {
      normal: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
    },
    lineHeights: {
      tight: "1.25",
      normal: "1.5",
      relaxed: "1.75",
    },
  },
  // Spacing scale
  spacing: {
    xs: "0.25rem", // 4px
    sm: "0.5rem", // 8px
    md: "1rem", // 16px
    lg: "1.5rem", // 24px
    xl: "2rem", // 32px
    "2xl": "2.5rem", // 40px
  },
  // Border radiuses
  radius: {
    sm: "0.25rem", // 4px
    md: "0.375rem", // 6px
    lg: "0.5rem", // 8px
    xl: "0.75rem", // 12px
    full: "9999px",
  },
  // Shadows
  shadows: {
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
  },
  // Z-index scale
  zIndex: {
    base: "1",
    dropdown: "1000",
    sticky: "1020",
    modal: "1030",
    popover: "1040",
    tooltip: "1050",
  },
} as const;

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: 'title1' | 'title2' | 'body1' | 'label';
  color?: keyof typeof designTokens.colors;
  component?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';
  children: React.ReactNode;
}

const variantStyles = {
  title1: `text-[${designTokens.typography.fontSizes.title1}] font-medium leading-normal`,
  title2: `text-[${designTokens.typography.fontSizes.title2}] font-medium leading-normal`,
  body1: `text-[${designTokens.typography.fontSizes.body1}] leading-normal`,
  label: `text-[${designTokens.typography.fontSizes.label}] leading-normal`,
};

const Typography = ({
  variant = 'body1',
  color = 'text',
  component: Component = 'p',
  className,
  children,
  ...props
}: TypographyProps) => {
  const colorClass = `text-[${designTokens.colors[color]}]`;

  return (
    <Component
      className={cn(
        variantStyles[variant],
        colorClass,
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};

// Predefined Typography variants for easier usage
export const H1 = (props: Omit<TypographyProps, 'variant'>) => (
  <Typography variant="title1" className='font-semibold' component="h1" {...props} />
);

export const H2 = (props: Omit<TypographyProps, 'variant'>) => (
  <Typography variant="title2" className='font-semibold' component="h2" {...props} />
);

export const P1 = (props: Omit<TypographyProps, 'variant'>) => (
  <Typography variant="body1" {...props} />
);

export const Label = (props: Omit<TypographyProps, 'variant'>) => (
  <Typography variant="label" component="span" {...props} />
);

export default Typography;