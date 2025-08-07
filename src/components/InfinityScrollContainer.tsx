import React, { useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

interface InfinityScrollContainerProps {
  children: React.ReactNode;
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  threshold?: number;
  loadingComponent?: React.ReactNode;
}

const InfinityScrollContainer: React.FC<InfinityScrollContainerProps> = ({
  children,
  hasMore,
  loading,
  onLoadMore,
  threshold = 100,
  loadingComponent,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);

  const handleScroll = useCallback(() => {
    if (!containerRef.current || loading || !hasMore) return;

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const scrollPosition = scrollTop + clientHeight;
    const shouldLoad = scrollHeight - scrollPosition <= threshold;

    if (shouldLoad) {
      onLoadMore();
    }
  }, [loading, hasMore, onLoadMore, threshold]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Intersection Observer for better performance
  useEffect(() => {
    if (!loadingRef.current || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) {
          onLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(loadingRef.current);
    
    return () => observer.disconnect();
  }, [hasMore, loading, onLoadMore]);

  const defaultLoadingComponent = (
    <div className="flex justify-center items-center py-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      <span className="ml-3 text-gray-600 dark:text-gray-400">Loading more posts...</span>
    </div>
  );

  return (
    <div ref={containerRef} className="h-full overflow-y-auto scrollbar-hide">
      {children}
      
      {hasMore && (
        <div ref={loadingRef}>
          {loading ? (
            loadingComponent || defaultLoadingComponent
          ) : (
            <div className="h-4" /> // Invisible trigger zone
          )}
        </div>
      )}
      
      {!hasMore && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8 text-gray-500 dark:text-gray-400"
        >
          🎉 You've reached the end! No more posts to load.
        </motion.div>
      )}
    </div>
  );
};

export default InfinityScrollContainer;