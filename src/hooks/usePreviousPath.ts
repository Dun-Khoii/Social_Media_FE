import { useLocation } from "react-router-dom";
import { useRef, useEffect } from "react";

export const usePreviousPath = () => {
  const location = useLocation();
  const prevPath = useRef<string | null>(null);

  useEffect(() => {
    // chỉ set khi chưa vào stories
    if (!location.pathname.startsWith("/stories")) {
      prevPath.current = location.pathname + location.search;
    }
  }, [location]);

  return prevPath.current;
};
