import { useState, useEffect, useCallback } from 'react';

interface UseInfinityScrollProps<T> {
  fetchFunction: (page: number, limit: number) => Promise<{ posts: T[], total: number, page: number, limit: number }>;
  limit?: number;
  mapFunction?: (posts: T[]) => Promise<T[]>;
}

export function useInfinityScroll<T>({ 
  fetchFunction, 
  limit = 10,
  mapFunction 
}: UseInfinityScrollProps<T>) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loadedIds, setLoadedIds] = useState(new Set<string>()); // Track loaded IDs

  const loadMore = useCallback(async (resetData = false) => {
    if (loading) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const currentPage = resetData ? 1 : page;
      const response = await fetchFunction(currentPage, limit);
      
      let newPosts = response.posts;
      
      // Apply mapping function if provided
      if (mapFunction) {
        newPosts = await mapFunction(newPosts);
      }

      if (resetData) {
        // Reset everything
        setData(newPosts);
        setPage(2);
        setLoadedIds(new Set(newPosts.map((post: any) => post._id)));
      } else {
        // Filter out duplicates based on ID
        const uniqueNewPosts = newPosts.filter((post: any) => !loadedIds.has(post._id));
        
        if (uniqueNewPosts.length > 0) {
          setData(prev => [...prev, ...uniqueNewPosts]);
          setLoadedIds(prev => {
            const newSet = new Set(prev);
            uniqueNewPosts.forEach((post: any) => newSet.add(post._id));
            return newSet;
          });
        }
        
        setPage(prev => prev + 1);
      }
      
      // Check if there are more posts
      const totalLoaded = resetData ? newPosts.length : data.length + newPosts.length;
      setHasMore(totalLoaded < response.total && newPosts.length > 0);
      
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [fetchFunction, limit, page, loading, data.length, mapFunction, loadedIds]);

  const refresh = useCallback(() => {
    setPage(1);
    setHasMore(true);
    setLoadedIds(new Set()); // Reset loaded IDs
    loadMore(true);
  }, [loadMore]);

  useEffect(() => {
    loadMore(true);
  }, []); // Remove dependencies để tránh re-fetch

  return {
    data,
    loading,
    setLoading,
    hasMore,
    error,
    loadMore: () => loadMore(false),
    refresh,
    setData,
  };
}