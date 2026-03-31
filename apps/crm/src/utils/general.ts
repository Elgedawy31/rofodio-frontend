import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const handleError = (error: unknown) => {
  if (error instanceof Error) {
    console.error(error.message);
    throw new Error(`${error.message}`);
  } else if (typeof error === "string") {
    throw new Error(`${error}`);
  } else {
    throw new Error(`Unknown error: ${JSON.stringify(error)}`);
  }
};

/**
 * Calculates the percentage between two numbers
 * @param part - The part/numerator value
 * @param total - The total/denominator value
 * @returns The percentage value rounded to 2 decimal places
 *
 * @example
 * // Returns 75
 * calculatePercentage(75, 100)
 *
 * @example
 * // Returns 33.33
 * calculatePercentage(1, 3)
 */
export const calculatePercentage = (part: number, total: number): number => {
  if (total === 0) {
    throw new Error("Total cannot be zero");
  }
  return Number(((part / total) * 100).toFixed(2));
};

export const genID = (): string =>
  `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
