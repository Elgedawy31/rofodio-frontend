import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Hook that handles click outside of the specified element
 * @param ref - React ref object for the element to detect clicks outside of
 * @param callback - Function to call when a click outside is detected
 */
function useClickOutside<T extends HTMLElement = HTMLElement>(ref: RefObject<T | null>, callback: () => void): void {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        callback();
      }
    };

    // Add event listener
    document.addEventListener('mousedown', handleClickOutside);

    // Clean up the event listener on component unmount
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [ref, callback]);
}

export default useClickOutside;
