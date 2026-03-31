import { IconType } from 'react-icons';
import * as Fa from 'react-icons/fa';
import * as Md from 'react-icons/md';
import * as Ai from 'react-icons/ai';
import * as Bs from 'react-icons/bs';
import * as Fi from 'react-icons/fi';
import * as Bi from 'react-icons/bi';
import * as Ri from 'react-icons/ri';
import * as Io from 'react-icons/io';
import * as Io5 from 'react-icons/io5';
import * as Hi from 'react-icons/hi';
import React from 'react';

// Combine all icon libraries
const IconLibraries = {
  ...Fa,
  ...Md,
  ...Ai,
  ...Bs,
  ...Fi,
  ...Bi,
  ...Ri,
  ...Io,
  ...Io5,
  ...Hi,
};

type IconLibraryType = typeof IconLibraries;
type IconNames = keyof IconLibraryType;

/**
 * Format icon name for display (e.g., "FaUser" -> "Fa User")
 * @param name Icon name
 * @returns Formatted name for display
 */
export const formatIconNameForDisplay = (name: string): string => {
  if (!name) return "";
  // Add space after two-letter prefix (Fa, Md, etc.)
  return name.replace(/^([A-Z][a-z])/, '$1 ');
};

/**
 * Format icon name for storage (e.g., "Fa User" -> "FaUser")
 * @param name Display name
 * @returns Formatted name for storage
 */
export const formatIconNameForStorage = (name: string): string => {
  if (!name) return "";
  // Remove spaces and ensure proper casing
  return name.replace(/\s+/g, '');
};

/**
 * Get an icon component by its name
 * @param name - Icon name (e.g., "FaUser", "MdHome", etc.)
 * @returns Icon component or undefined if not found
 */
export const getIcon = (name: string): IconType | undefined => {
  if (!name) return undefined;
  // Format the name to ensure proper format
  const formattedName = formatIconNameForStorage(name);
  return IconLibraries[formattedName as IconNames];
};

interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  className?: string;
}

/**
 * Render an icon component with fallback
 * @param props - Icon props including name and className
 * @returns JSX element
 */
export const Icon: React.FC<IconProps> = ({ 
  name, 
  className = "h-4 w-4",
  ...props 
}) => {
  const IconComponent = getIcon(name);
  return IconComponent ? React.createElement(IconComponent, { className, ...props }) : null;
};
