// Thêm vào đầu file, sau các import
import { useState, useEffect, useMemo, useCallback, useRef } from "react";

// Custom hook useDebounce
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Thiết lập timer sau mỗi lần value thay đổi
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup function sẽ chạy khi value thay đổi
    // và khi component unmount
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
export default useDebounce;
