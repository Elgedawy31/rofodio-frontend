import { z } from "zod";

/**
 * URL validation utility that combines multiple validation strategies
 * for robust URL checking in real-world applications
 */

// Zod schema for URL validation
const urlSchema = z
  .string()
  .url()
  .transform((url) => url.trim());

// Allowed protocols for URLs
const ALLOWED_PROTOCOLS = ["http:", "https:", "s3:"];

// Maximum length for URLs
const MAX_URL_LENGTH = 2083; // Common browser URL length limit

export const isValidUrl = (urlString: string): boolean => {
  try {
    // Basic cleanup
    const trimmedUrl = urlString.trim();

    // Check URL length
    if (trimmedUrl.length === 0 || trimmedUrl.length > MAX_URL_LENGTH) {
      return false;
    }

    // Try parsing the URL
    const parsedUrl = new URL(trimmedUrl);

    // Check protocol
    if (!ALLOWED_PROTOCOLS.includes(parsedUrl.protocol)) {
      return false;
    }

    // Validate using Zod schema
    urlSchema.parse(trimmedUrl);

    // Additional checks for specific requirements
    // Check for valid hostname
    if (!parsedUrl.hostname) {
      return false;
    }

    // Check for suspicious characters
    const hasSuspiciousChars = /[\s<>\\{}|^`]/.test(trimmedUrl);
    if (hasSuspiciousChars) {
      return false;
    }

    // Specific check for S3 URLs
    if (parsedUrl.protocol === "s3:") {
      // Validate S3 URL format
      const s3Pattern = /^s3:\/\/[a-zA-Z0-9.\-]+\/.*$/;
      if (!s3Pattern.test(trimmedUrl)) {
        return false;
      }
    }

    return true;
  } catch (error) {
    return false;
  }
};

// Helper function to format URLs (ensures consistency)
export const formatUrl = (url: string): string => {
  try {
    const trimmedUrl = url.trim();
    const parsedUrl = new URL(trimmedUrl);
    return parsedUrl.toString();
  } catch (error) {
    throw new Error("Invalid URL provided for formatting");
  }
};
