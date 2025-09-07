import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';

interface Option {
  value: string;
  label: string;
}

interface CustomMultiSelectProps {
  options: Option[];
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  maxDisplay?: number;
}

const CustomMultiSelect: React.FC<CustomMultiSelectProps> = ({
  options,
  values,
  onChange,
  placeholder = "Select options",
  className = "",
  disabled = false,
  maxDisplay = 2
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter options based on search term
  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get selected options
  const selectedOptions = options.filter(option => values.includes(option.value));

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle option toggle
  const handleOptionToggle = (optionValue: string) => {
    const newValues = values.includes(optionValue)
      ? values.filter(v => v !== optionValue)
      : [...values, optionValue];
    onChange(newValues);
  };

  // Remove selected option
  const removeOption = (optionValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(values.filter(v => v !== optionValue));
  };

  // Render selected tags
  const renderSelectedTags = () => {
    if (selectedOptions.length === 0) {
      return <span className="text-gray-400 dark:text-gray-500">{placeholder}</span>;
    }

    const displayedOptions = selectedOptions.slice(0, maxDisplay);
    const remainingCount = selectedOptions.length - maxDisplay;

    return (
      <div className="flex flex-wrap items-center gap-1">
        {displayedOptions.map(option => (
          <span
            key={option.value}
            className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-xs"
          >
            {option.label}
            <button
              onClick={(e) => removeOption(option.value, e)}
              className="hover:bg-purple-200 dark:hover:bg-purple-800 rounded-full p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        {remainingCount > 0 && (
          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-xs">
            +{remainingCount} more
          </span>
        )}
      </div>
    );
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Selected Values Display */}
      <div
        className={`
          w-full p-3 border rounded-xl cursor-pointer transition-all duration-200 min-h-[48px]
          ${disabled 
            ? 'bg-gray-100 dark:bg-gray-600 cursor-not-allowed opacity-60' 
            : 'bg-white dark:bg-gray-700 hover:border-purple-400'
          }
          ${isOpen 
            ? 'border-purple-500 ring-2 ring-purple-500/20' 
            : 'border-gray-200 dark:border-gray-600'
          }
          flex items-center justify-between
        `}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <div className="flex-1 min-w-0">
          {renderSelectedTags()}
        </div>
        <ChevronDown 
          className={`w-5 h-5 text-gray-400 transition-transform duration-200 flex-shrink-0 ml-2 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </div>

      {/* Dropdown Menu */}
      {isOpen && !disabled && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl shadow-lg max-h-60 overflow-hidden">
          {/* Search Input */}
          <div className="p-3 border-b border-gray-200 dark:border-gray-600">
            <input
              type="text"
              placeholder="Search options..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-2 text-sm bg-gray-50 dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white placeholder-gray-400"
              autoFocus
            />
          </div>

          {/* Options List */}
          <div className="max-h-40 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <div
                  key={option.value}
                  className={`
                    px-3 py-2 cursor-pointer transition-colors duration-150
                    hover:bg-purple-50 dark:hover:bg-purple-900/20
                    flex items-center justify-between
                    ${values.includes(option.value) ? 'bg-purple-50 dark:bg-purple-900/20' : ''}
                  `}
                  onClick={() => handleOptionToggle(option.value)}
                >
                  <span className="text-gray-900 dark:text-white text-sm">
                    {option.label}
                  </span>
                  {values.includes(option.value) && (
                    <Check className="w-4 h-4 text-purple-500" />
                  )}
                </div>
              ))
            ) : (
              <div className="px-3 py-4 text-center text-gray-400 dark:text-gray-500 text-sm">
                No options found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomMultiSelect;