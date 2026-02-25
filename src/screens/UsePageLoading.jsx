import { useState, useCallback } from 'react';

/**
 * 🎯 Custom Hook: usePageLoading
 * Manages loading state for a page with multiple async operations
 * 
 * Usage:
 * const { isLoading, setLoading, startLoading, stopLoading } = usePageLoading();
 * 
 * // In your useEffect:
 * useEffect(() => {
 *   startLoading();
 *   try {
 *     await Promise.all([fetchData1(), fetchData2(), ...]);
 *   } finally {
 *     stopLoading();
 *   }
 * }, []);
 */
export const UsePageLoading = (initialState = true) => {
  const [isLoading, setIsLoading] = useState(initialState);

  const startLoading = useCallback(() => {
    setIsLoading(true);
  }, []);

  const stopLoading = useCallback(() => {
    setIsLoading(false);
  }, []);

  const setLoading = useCallback((state) => {
    setIsLoading(state);
  }, []);

  return {
    isLoading,
    setLoading,
    startLoading,
    stopLoading,
  };
};

export default UsePageLoading;