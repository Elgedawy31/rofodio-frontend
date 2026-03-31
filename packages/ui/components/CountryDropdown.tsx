import React , { useRef, useState } from "react";
import { countries } from "./Countires";

// Type assertion for countries array
const typedCountries = countries as Country[];

interface Country {
    name: string;
    code: string;
    flag: string;
    countryCode?: string; // Make this optional to accommodate existing usage
}

interface CountryDropdownProps {
    selectedCountry: Country;
    onSelectCountry: (country: Country | ((prevState: Country) => Country)) => void;
    isOpen: boolean;
    onToggle: () => void;
    onClose: () => void;
    highlightedIndex: number;
    onHighlightIndex: (value: number | ((prevState: number) => number)) => void;
    inputRef?: React.RefObject<HTMLInputElement>;
}

function CountryDropdown({
    selectedCountry,
    onSelectCountry,
    isOpen,
    onToggle,
    onClose,
    highlightedIndex,
    onHighlightIndex,
    inputRef,
}: CountryDropdownProps) {
    const dropdownRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredCountries: Country[] = typedCountries
        .filter(
            (country) =>
                country.name.toLowerCase().startsWith(searchQuery.toLowerCase()) ||
                country.code.toLowerCase().startsWith(searchQuery.toLowerCase())
        )
        .reduce<Country[]>((unique, country) => {
            // Remove duplicates based on country code
            if (!unique.some((item) => item.code === country.code)) {
                unique.push(country);
            }
            return unique;
        }, []);

    const handleKeyDown = (e: KeyboardEvent) => {
        if (!isOpen) return;

        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                onHighlightIndex((prev) => (prev + 1) % filteredCountries.length);
                break;
            case "ArrowUp":
                e.preventDefault();
                onHighlightIndex(
                    (prev) =>
                        (prev - 1 + filteredCountries.length) % filteredCountries.length
                );
                break;
            case "Enter":
                e.preventDefault();
                if (filteredCountries.length > 0) {
                    onSelectCountry(filteredCountries[highlightedIndex]);
                }
                onClose();
                inputRef?.current?.focus();
                break;
            case "Escape":
                onClose();
                break;
            default:
                break;
        }
    };

    React.useEffect(() => {
        // Reset search when dropdown closes
        if (!isOpen) {
            setSearchQuery("");
        } else {
            // Focus search input when dropdown opens
            setTimeout(() => {
                searchInputRef.current?.focus();
            }, 0);
        }
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            document.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [
        isOpen,
        onClose,
        onSelectCountry,
        highlightedIndex,
        onHighlightIndex,
        inputRef,
    ]);

    return (
        <div className="flex items-center gap-2 relative" ref={dropdownRef}>
            <button
                onClick={onToggle}
                className="flex items-center gap-2 text-xl bg-gray-50 dark:bg-gray-600 p-2 rounded-lg hover:bg-gray-100 min-w-[100px]"
                aria-expanded={isOpen}
                aria-haspopup="listbox"
            >
                <img
                    src={selectedCountry.flag}
                    alt={`Flag of ${selectedCountry.name}`}
                    className="w-6 h-4 object-cover rounded"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{selectedCountry.code}</span>
                <svg
                    className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""
                        }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                    />
                </svg>
            </button>
            {isOpen && (
                <div
                    className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-100 py-1 z-10 max-h-[300px] overflow-y-auto custom-scrollbar"
                    role="listbox"
                >
                    <div className="sticky top-0 p-2 bg-white dark:bg-gray-700 border-b border-gray-100">
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                onHighlightIndex(0);
                            }}
                            className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded 
              bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                            placeholder="Search countries..."
                        />
                    </div>
                    {filteredCountries?.map((country, index) => (
                        <button
                            key={country.code}
                            role="option"
                            aria-selected={selectedCountry.code === country.code}
                            onClick={() => {
                                onSelectCountry(country);
                                onClose();
                                setSearchQuery("");
                                inputRef?.current?.focus();
                            }}
                            onMouseEnter={() => onHighlightIndex(index)}
                            className={`flex items-center gap-3 w-full px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-400 text-left ${index === highlightedIndex ? "bg-gray-50 dark:bg-gray-800" : ""
                                }`}
                        >
                            <img
                                src={country.flag}
                                alt={`Flag of ${country.name}`}
                                className="w-6 h-4 object-cover rounded"
                            />
                            <div>
                                <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{country.name}</div>
                                <div className="text-xs  text-gray-700 dark:text-gray-200">{country.code}</div>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}


export default CountryDropdown;
