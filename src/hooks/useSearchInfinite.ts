import { useCallback, useEffect, useRef, useState } from "react";

type WithId = { _id: string };

type SearchFunction<T extends WithId> = (params: {
  query?: string;
  page: number;
  limit: number;
  filters?: Record<string, any>;
}) => Promise<{
  items: T[];
  total: number;
  page: number;
  limit: number;
}>;

interface UseSearchInfiniteProps<T extends WithId> {
  searchFunction: SearchFunction<T>;
  limit?: number;
  debounceMs?: number;
  mapFunction?: (items: T[]) => Promise<T[]> | T[];
  initialFilters?: Record<string, any>;
}

export function useSearchInfinite<T extends WithId>({
  searchFunction,
  limit = 10,
  debounceMs = 300,
  mapFunction,
  initialFilters = {},
}: UseSearchInfiniteProps<T>) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(initialFilters);

  // ✅ Use ref instead of state to avoid re-renders
  const loadedIdsRef = useRef(new Set<string>());
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoadRef = useRef(true);

  // ✅ loadMore function - stable reference
  const loadMore = useCallback(
    async (reset = false) => {
      if (loading || (!reset && !hasMore)) return;

      setLoading(true);
      setError(null);

      try {
        const currentPage = reset ? 1 : page;
        const response = await searchFunction({
          query: query.trim(),
          page: currentPage,
          limit,
          filters,
        });

        let newItems: T[] = response.items;

        // Apply mapping
        if (mapFunction) {
          newItems = await mapFunction(newItems);
        }

        // Reset loaded IDs if this is a fresh search
        if (reset) {
          loadedIdsRef.current.clear();
        }

        // Filter duplicates
        const uniqueItems = newItems.filter((item) => !loadedIdsRef.current.has(item._id));
        uniqueItems.forEach((item) => loadedIdsRef.current.add(item._id));

        setData((prev) => (reset ? uniqueItems : [...prev, ...uniqueItems]));

        if (!reset) {
          setPage((prev) => prev + 1);
        }

        const totalLoaded = reset ? uniqueItems.length : data.length + uniqueItems.length;
        setHasMore(totalLoaded < response.total && uniqueItems.length > 0);
      } catch (err) {
        console.error("Search error:", err);
        setError(err instanceof Error ? err.message : "Lỗi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    },
    [searchFunction, query, page, limit, filters, loading, hasMore, data.length, mapFunction]
  );

  // ✅ Debounced search - use ref to call loadMore
  const debouncedSearch = useCallback(
    (searchQuery: string, searchFilters: Record<string, any>) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        setQuery(searchQuery);
        setFilters(searchFilters);
        setPage(1);
        setData([]);
        loadedIdsRef.current.clear();
        // Don't call loadMore here, let useEffect handle it
      }, debounceMs);
    },
    [debounceMs]
  );

  // ✅ Search wrapper
  const search = useCallback(
    (newQuery: string, newFilters?: Record<string, any>) => {
      debouncedSearch(newQuery, { ...filters, ...newFilters });
    },
    [debouncedSearch, filters]
  );

  // ✅ Refresh function
  const refresh = useCallback(() => {
    setPage(1);
    setData([]);
    loadedIdsRef.current.clear();
    loadMore(true);
  }, [loadMore]);

  // ✅ Initial load - only once
  useEffect(() => {
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      loadMore(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // ✅ Load when query/filters change (after debounce)
  useEffect(() => {
    if (!isInitialLoadRef.current) {
      loadMore(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, filters]); // Run when query or filters change

  // ✅ Cleanup debounce
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return {
    data,
    loading,
    hasMore,
    error,
    loadMore: () => loadMore(false),
    refresh,
    search,
    setData,
    query,
    filters,
  };
}
