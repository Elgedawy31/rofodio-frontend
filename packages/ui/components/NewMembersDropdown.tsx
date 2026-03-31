import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Search, X, Check, Filter } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import FilteringUsersPopup from "./FilteringUsersPopup";

interface MouseEvent {
  target: EventTarget | null;
}

interface Option {
  id: string;
  name: string;
  avatar?: string;
}

const NewMembersDropdown = ({
  options = [],
  selectedMembers = [],
  onSelect,
  onRemove,
  showFilter,
  selectedItemsRows = 1,
  getAllJobTitles,
  getFilteredUsers,
}: {
  options: any[];
  selectedMembers: string[];
  onSelect: (member: any) => void;
  onRemove?: (index: number) => void;
  showFilter?: boolean;
  selectedItemsRows?: number;
  getFilteredUsers?: any;
  getAllJobTitles?: any;
}) => {
  const [visibleCount, setVisibleCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate how many items to show based on container width
  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;

    // Estimate how many items fit in container width
    // Average item width ~208px (including gap)
    const containerWidth = container.offsetWidth;
    const itemsPerRow = Math.floor(containerWidth / 208);
    const maxItems = itemsPerRow * selectedItemsRows;

    setVisibleCount(Math.min(selectedMembers.length, maxItems));
  }, [selectedMembers, selectedItemsRows]);

  const [isOpen, setIsOpen] = useState(false);
  const [userFilter, setUserFilter] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownPosition, setDropdownPosition] = useState<{ top: string; left: string; width: string }>({
    top: 'auto',
    left: '0',
    width: '100%'
  });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch();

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

  useEffect(() => {
    dispatch(getFilteredUsers({ title: "" }) as any);
  }, []);

  const { filteredUsers } = useSelector((state: any) => state.auth);

  const filteredOptions =
    filteredUsers
      ?.filter((user: any) => {
        // First check if this user exists in the original options
        const existsInOptions = options.some((option) => option.id === user.id);
        if (!existsInOptions) return false;

        // Then apply search filter
        const fullName =
          `${user?.name?.first} ${user?.name?.last}`.toLowerCase();
        return fullName.includes(searchTerm.toLowerCase());
      })
      ?.map((user: any) => ({
        id: user?.id,
        name: `${user?.name?.first} ${user?.name?.last}`,
        avatar: user?.avatar,
        email: user?.email,
        phone: user?.phone,
        jobTitle: user?.jobTitle,
      })) || [];

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
    if (!isOpen) {
      // Focus search input when opening dropdown
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
    }
  };

  const handleSelect = (
    e: React.MouseEvent<HTMLDivElement>,
    option: Option
  ): void => {
    e.preventDefault();
    e.stopPropagation();
    if (onSelect) {
      onSelect(option);
    }
  };

  const getContactName = (contactId: string) => {
    const contact = options?.find((c) => c.id === contactId);
    return contact
      ? contact?.name?.first + " " + contact?.name?.last
      : contactId;
  };

  const getContactAvatar = (contactId: string) => {
    const contact = options.find((c) => c.id === contactId);
    return contact ? contact.avatar : "";
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="relative w-full" ref={dropdownRef} style={{ isolation: 'isolate' }}>
      {/* Dropdown Button */}
      <div className={`flex ${showFilter ? "gap-1" : ""}`}>
        <button
          type="button"
          onClick={toggleDropdown}
          className="w-full h-[48px] px-3 text-left border-2 bg-white dark:bg-transparent dark:border-[#374151] rounded-lg shadow-sm hover:border-gray-300 dark:hover:border-[#4B5563] focus:outline-none focus:ring-2 focus:ring-primary-500 flex items-center justify-between"
        >
          <span className="text-gray-500 dark:text-gray-400 ">
            {selectedMembers.length === 0
              ? "Select a contact"
              : `${selectedMembers.length} member${selectedMembers.length === 1 ? "" : "s"
              } selected`}
          </span>
          <ChevronDown
            className={`w-5 h-5 text-gray-400 dark:text-gray-500 transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""
              }`}
          />
        </button>
        {showFilter && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setUserFilter(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-black text-white dark:bg-gray-100 dark:text-black rounded-lg dark:hover:bg-gray-200 transition-colors"
          >
            <Filter className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="fixed bg-white dark:bg-gray-800 border dark:border-[#374151] rounded-lg shadow-lg z-[60] overflow-hidden" style={{
          top: dropdownPosition.top,
          left: dropdownPosition.left,
          width: dropdownPosition.width
        }}>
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
            <button
              type="button"
              className="w-full px-3 py-2 hover:bg-gray-50 dark:hover:bg-[#272E42] cursor-pointer flex items-center justify-between"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const allSelected = options.length === selectedMembers.length;
                if (allSelected) {
                  // Deselect all
                  if (onRemove) {
                    for (let i = selectedMembers.length - 1; i >= 0; i--) {
                      onRemove(0);
                    }
                  }
                } else {
                  // Select all
                  options.forEach((option) => {
                    if (!selectedMembers.includes(option.id)) {
                      if (onSelect) {
                        onSelect(option);
                      }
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
            </button>
            {filteredOptions?.length === 0 ? (
              <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-center">
                No results found
              </div>
            ) : (
              <ul className="py-">
                {filteredOptions?.map((option: any) => (
                  <div
                    key={option?.id}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelect(e, option);
                      return false;
                    }}
                    className="w-full px-3 py-2 hover:bg-gray-50 dark:hover:bg-[#272E42] cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={
                          option?.avatar ||
                          "https://www.gravatar.com/avatar/?d=mp"
                        }
                        onError={(e) =>
                        ((e.target as HTMLImageElement).src =
                          "https://www.gravatar.com/avatar/?d=mp")
                        }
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
                  </div>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Selected Members */}
      <div className="mt-2 flex flex-wrap gap-2" ref={containerRef}>
        {selectedMembers.slice(0, visibleCount).map((member, index) => (
          <div
            key={index}
            className="flex items-center gap-2 bg-white dark:bg-gray-600 px-3 py-1.5 rounded-full shadow-sm"
          >
            <img
              src={
                getContactAvatar(member) ||
                "https://www.gravatar.com/avatar/?d=mp"
              }
              onError={(e) =>
              ((e.target as HTMLImageElement).src =
                "https://www.gravatar.com/avatar/?d=mp")
              }
              // alt={getContactName(member)}
              className="w-6 h-6 rounded-full"
            />
            <span className="text-sm dark:text-white">
              {getContactName(member)}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onRemove) {
                  onRemove(index);
                }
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
      {showFilter && (
        <FilteringUsersPopup
          modalOpen={userFilter}
          setModalOpen={setUserFilter}
          getAllJobTitles={getAllJobTitles}
          getFilteredUsers={getFilteredUsers}
        />
      )}
    </div>
  );
};

export default NewMembersDropdown;
