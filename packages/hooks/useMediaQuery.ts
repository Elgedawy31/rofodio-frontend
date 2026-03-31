import { useState, useEffect } from 'react';

export function useMediaQuery(query: string): boolean {
  // Initialize with the current match
  const [matches, setMatches] = useState(() => {
    // Ensure we're in the browser environment
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia(query);
      
      // Initial check
      setMatches(mediaQuery.matches);

      // Create event listener function
      const listener = (event: MediaQueryListEvent) => {
        setMatches(event.matches);
      };

      // Add the listener
      mediaQuery.addEventListener('change', listener);

      // Cleanup
      return () => {
        mediaQuery.removeEventListener('change', listener);
      };
    }
  }, [query]); // Only re-run if the query changes

  return matches;
}
