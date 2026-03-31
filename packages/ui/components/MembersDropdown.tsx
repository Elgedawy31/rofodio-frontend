import React, { useState, useEffect, useRef, ChangeEvent, MouseEvent } from "react";
import { ChevronDown, Search, X, Check } from "lucide-react";

// Define the interface for member options
interface MemberOption {
  id: string;
  name: string;
  avatar?: string;
  [key: string]: any; // Allow for additional properties
}

// Define the props interface for the component
interface MembersDropdownProps {
  options?: MemberOption[];
  selectedMembers?: (string)[];
  onSelect?: (option: MemberOption) => void;
  onRemove?: (index: number) => void;
  showSelectAll?: boolean;
  showSelectedMembers?: boolean;
  showSingleMember?: boolean;
}

const MembersDropdown: React.FC<MembersDropdownProps> = ({
  options = [],
  selectedMembers = [],
  onSelect,
  onRemove,
  showSelectAll = true,
  showSelectedMembers = true,
  showSingleMember = true,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filteredOptions, setFilteredOptions] = useState<MemberOption[]>(options);
  const [visibleCount, setVisibleCount] = useState(0);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: string; left: string; width: string }>({
    top: 'auto',
    left: '0',
    width: '100%'
  });
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Calculate how many items to show based on container width
  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;

    // Estimate how many items fit in container width
    // Average item width ~208px (including gap)
    const containerWidth = container.offsetWidth;
    const itemsPerRow = Math.floor(containerWidth / 208);
    const maxItems = itemsPerRow * 1; // Default to 1 row

    setVisibleCount(Math.min(selectedMembers.length, maxItems));
  }, [selectedMembers]);

  // Filter options based on search term
  useEffect(() => {
    const filtered = options.filter((option) =>
      option.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredOptions(filtered);
  }, [searchTerm, options]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | any): void => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  // Update dropdown position when it's opened or window is resized
  useEffect(() => {
    if (!isOpen || !dropdownRef.current) return;

    const updatePosition = () => {
      if (!dropdownRef.current) return;

      const rect = dropdownRef.current.getBoundingClientRect();
      const buttonElement = dropdownRef.current.querySelector('button');
      const buttonHeight = buttonElement ? buttonElement.offsetHeight : 0;

      // Calculate available space below and above
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - (rect.top + buttonHeight);
      const dropdownHeight = 350; // Approximate max height of dropdown (300px max-height + padding)

      // Position dropdown above or below based on available space
      const positionAbove = spaceBelow < dropdownHeight && rect.top > dropdownHeight;

      // If dropdown would be partially off-screen to the right, adjust left position
      const rightEdge = rect.left + rect.width;
      const exceedsRight = rightEdge > window.innerWidth;
      const adjustedLeft = exceedsRight ? window.innerWidth - rect.width - 10 : rect.left;

      setDropdownPosition({
        top: positionAbove
          ? `${rect.top - dropdownHeight - 8}px`
          : `${rect.top + buttonHeight + 8}px`,
        left: `${adjustedLeft}px`,
        width: `${rect.width}px`
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [isOpen]);
  const toggleDropdown = (): void => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      // Focus search input when opening dropdown
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
    }
  };

  const handleSelect = (option: MemberOption): void => {
    if (onSelect) {
      onSelect(option);
      if (showSingleMember) {
        setIsOpen(false);
      }
    }
  };

  const getContactName = (contactId: string): string => {
    const contact = options.find((c) => c.id === contactId);
    return contact ? contact.name : String(contactId);
  };

  const getContactAvatar = (contactId: string): string => {
    const contact = options.find((c) => c.id === contactId);
    return contact?.avatar || "";
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Dropdown Button */}
      <button
        type="button"
        onClick={toggleDropdown}
        className="w-full h-[48px] px-3 text-left border-2 bg-white dark:bg-transparent dark:border-[#374151] rounded-lg shadow-sm hover:border-gray-300 dark:hover:border-[#4B5563] focus:outline-none focus:ring-2 focus:ring-primary-500 flex items-center justify-between"
      >
        <span className="text-gray-500 dark:text-gray-400">
          {selectedMembers.length === 0
            ? "Select a member"
            : showSingleMember
              ? getContactName(selectedMembers[0])
              : `${selectedMembers.length} member${selectedMembers.length === 1 ? "" : "s"
              } selected`}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-gray-400 dark:text-gray-500 transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""
            }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="fixed bg-white dark:bg-gray-800 border dark:border-[#374151] rounded-lg shadow-lg z-[60] overflow-hidden" style={{
          top: dropdownPosition.top,
          left: dropdownPosition.left,
          width: dropdownPosition.width
        }}>
          {options.length === 0 ? (
            <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-center">
              No available members
            </div>
          ) : (
            <>
              {/* Search Input */}
              <div className="p-2 border-b dark:border-[#374151]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className="w-full pl-10 pr-4 text-sm bg-transparent border dark:border-[#374151] dark:text-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:border-[#4B5563]"
                  />
                </div>
              </div>

              {/* Options List */}
              <div className="max-h-[300px] overflow-auto custom-scrollbar">
                {/* Select All Option */}
                {showSelectAll && (
                  <div
                    className="w-full px-3 py-2 hover:bg-gray-50 dark:hover:bg-[#272E42] cursor-pointer flex items-center justify-between"
                    onClick={() => {
                      const allSelected =
                        options.length === selectedMembers.length;
                      if (allSelected) {
                        // Deselect all
                        onRemove &&
                          [...Array(selectedMembers.length)].forEach((_, i) =>
                            onRemove(0)
                          );
                      } else {
                        // Select all
                        options.forEach((option) => {
                          if (!selectedMembers.includes(option.id)) {
                            onSelect && onSelect(option);
                          }
                        });
                      }
                    }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-[#1E2330] flex items-center justify-center">
                        <Check
                          className={`w-5 h-5 transition-transform duration-200 ${options.length === selectedMembers.length
                            ? "text-primary-500 scale-100"
                            : "text-gray-400 dark:text-gray-500 scale-75"
                            }`}
                        />
                      </div>
                      <span className="text-gray-700 dark:text-gray-200 text-sm">
                        Select All
                      </span>
                    </div>
                  </div>
                )}
                {filteredOptions?.length === 0 ? (
                  <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-center">
                    No results found
                  </div>
                ) : (
                  <ul className="py-">
                    {filteredOptions?.map((option) => (
                      <li
                        key={option?.id}
                        onClick={(e: React.MouseEvent<HTMLLIElement>) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleSelect(option);
                        }}
                        className="w-full px-3 py-2 hover:bg-gray-50 dark:hover:bg-[#272E42] cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          <img
                            src={option?.avatar || "https://www.gravatar.com/avatar/?d=mp"}
                            onError={(e: React.SyntheticEvent<HTMLImageElement>) => (e.currentTarget.src = "https://www.gravatar.com/avatar/?d=mp")}
                            alt={option?.name}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <span className="text-gray-700 dark:text-gray-200 text-sm">
                            {option?.name}
                          </span>
                        </div>
                        {selectedMembers.includes(option.id) && (
                          <Check className="w-5 h-5 text-primary-500 animate-scale-check" />
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Selected Members */}
      {showSelectedMembers && (
        <div className="mt-2 flex flex-wrap gap-2" ref={containerRef}>
          {selectedMembers.slice(0, visibleCount).map((member, index) => (
            <div
              key={index}
              className="flex items-center gap-2 bg-white dark:bg-gray-600 px-3 py-1.5 rounded-full shadow-sm"
            >
              <img
                src={getContactAvatar(member) || "https://www.gravatar.com/avatar/?d=mp"}
                onError={(e: React.SyntheticEvent<HTMLImageElement>) => (e.currentTarget.src = "https://www.gravatar.com/avatar/?d=mp")}
                alt={getContactName(member)}
                className="w-6 h-6 rounded-full"
              />
              <span className="text-sm dark:text-white">
                {getContactName(member)}
              </span>
              <button
                type="button"
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onRemove && onRemove(index);
                }}
                className="cursor-pointer"
              >
                <X className="w-4 h-4 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200" />
              </button>
            </div>
          ))}
          {selectedMembers.length > visibleCount && (
            <div className="flex items-center gap-2 bg-white dark:bg-gray-600 px-3 py-1.5 rounded-full shadow-sm">
              <span className="text-sm dark:text-white">
                +{selectedMembers.length - visibleCount}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MembersDropdown;
