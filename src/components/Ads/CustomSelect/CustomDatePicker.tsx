import React, { useState, useRef, useEffect } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

interface CustomDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  minDate?: string;
  maxDate?: string;
  dropDirection?: "up" | "down" | "auto";
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  value,
  onChange,
  placeholder = "Select date",
  className = "",
  disabled = false,
  minDate,
  maxDate,
  dropDirection = "up",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [calculatedDirection, setCalculatedDirection] = useState<"up" | "down">(
    "up"
  );
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Calculate dropdown direction based on available space
  useEffect(() => {
    if (dropDirection === "auto" && isOpen && inputRef.current) {
      const inputRect = inputRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - inputRect.bottom;
      const spaceAbove = inputRect.top;
      const calendarHeight = 400; // Approximate calendar height

      if (spaceBelow < calendarHeight && spaceAbove > calendarHeight) {
        setCalculatedDirection("up");
      } else {
        setCalculatedDirection("down");
      }
    } else if (dropDirection !== "auto") {
      setCalculatedDirection(dropDirection);
    }
  }, [isOpen, dropDirection]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Initialize current month based on selected date
  useEffect(() => {
    if (value) {
      const selectedDate = new Date(value);
      setCurrentMonth(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      );
    }
  }, [value]);

  // Format display date
  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Get days in month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];

    for (let i = 0; i < startingDayOfWeek; i++) days.push(null);

    for (let d = 1; d <= daysInMonth; d++) {
      days.push(new Date(year, month, d));
    }
    const TOTAL_CELLS = 42;
    while (days.length < TOTAL_CELLS) days.push(null);

    return days;
  };

  const handleDateClick = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];

    // Check min/max date constraints
    if (minDate && dateStr < minDate) return;
    if (maxDate && dateStr > maxDate) return;

    onChange(dateStr);
    setIsOpen(false);
  };

  const handlePrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const isDateDisabled = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    if (minDate && dateStr < minDate) return true;
    if (maxDate && dateStr > maxDate) return true;
    return false;
  };

  const isDateSelected = (date: Date) => {
    if (!value) return false;
    return date.toISOString().split("T")[0] === value;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const days = getDaysInMonth(currentMonth);

  // Determine dropdown positioning classes
  const getDropdownClasses = () => {
    const baseClasses =
      "absolute left-0 right-0 z-50 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl shadow-lg overflow-hidden";

    if (calculatedDirection === "up") {
      return `${baseClasses} bottom-full mb-1`;
    } else {
      return `${baseClasses} top-full mt-1`;
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Date Input Display */}
      <div
        ref={inputRef}
        className={`
          w-full p-3 border rounded-xl cursor-pointer transition-all duration-200
          ${
            disabled
              ? "bg-gray-100 dark:bg-gray-600 cursor-not-allowed opacity-60"
              : "bg-white dark:bg-gray-700 hover:border-purple-400"
          }
          ${
            isOpen
              ? "border-purple-500 ring-2 ring-purple-500/20"
              : "border-gray-200 dark:border-gray-600"
          }
          flex items-center justify-between
        `}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <span
          className={`${
            value
              ? "text-gray-900 dark:text-white"
              : "text-gray-400 dark:text-gray-500"
          }`}
        >
          {value ? formatDisplayDate(value) : placeholder}
        </span>
        <Calendar className="w-5 h-5 text-gray-400" />
      </div>

      {/* Calendar Dropdown */}
      {isOpen && !disabled && (
        <div className={getDropdownClasses()}>
          {/* Calendar Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-600">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>

            <div className="font-semibold text-gray-900 dark:text-white">
              {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="p-4">
            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {daysOfWeek.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 p-2"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((date, index) => {
                if (!date) {
                  return <div key={`empty-${index}`} className="h-9" />;
                }

                const disabled = isDateDisabled(date);
                const selected = isDateSelected(date);
                const today = isToday(date);

                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    onClick={() => !disabled && handleDateClick(date)}
                    disabled={disabled}
                    className={`
          h-9 w-full text-sm rounded-lg transition-all duration-150 relative
          ${
            disabled
              ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
              : "text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-900/20"
          }
          ${selected ? "bg-purple-500 text-white hover:bg-purple-600" : ""}
          ${
            today && !selected
              ? "bg-gray-100 dark:bg-gray-600 font-semibold"
              : ""
          }
        `}
                  >
                    {date.getDate()}
                    {today && !selected && (
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-purple-500 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Today shortcut */}
          <div className="border-t border-gray-200 dark:border-gray-600 p-3">
            <button
              type="button"
              onClick={() => handleDateClick(new Date())}
              className="w-full px-4 py-2 text-sm font-medium bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200 hover:scale-[1.02] hover:shadow-md active:scale-[0.98] flex items-center justify-center space-x-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Today</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDatePicker;
