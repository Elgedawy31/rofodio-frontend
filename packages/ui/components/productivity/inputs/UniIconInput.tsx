import { forwardRef, useState, useMemo, useCallback, useEffect } from "react";
import { Input, Popover, PopoverTrigger, PopoverContent, Button, Tab, Tabs } from "@heroui/react";
import { Search } from "lucide-react";
import * as Fa from "react-icons/fa";
import * as Md from "react-icons/md";
import * as Ai from "react-icons/ai";
import * as Bs from "react-icons/bs";
import * as Fi from "react-icons/fi";
import * as Bi from "react-icons/bi";
import * as Ri from "react-icons/ri";
import * as Io from "react-icons/io";
import * as Io5 from "react-icons/io5";
import * as Hi from "react-icons/hi";
import React from "react";
import { Icon } from "../tempUtils/iconUtils";

const formatIconNameForStorage = (name: string): string => {
  if (!name) return "";
  // Remove spaces and ensure proper casing
  return name.replace(/\s+/g, '');
};

const formatIconNameForDisplay = (name: string): string => {
  if (!name) return "";
  // Add space after two-letter prefix (Fa, Md, etc.)
  return name.replace(/^([A-Z][a-z])/, '$1 ');
};

// Add global CSS to disable pointer events when closed
const popoverStyles = `
  [data-state="closed"] .popover-content {
    pointer-events: none;
    visibility: hidden;
  }
`;

interface UniIconInputProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChange?: (event: { target: { value: string; name?: string } }) => void;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  className?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  errorMessage?: string;
  name?: string;
  isInvalid?: boolean;
  helperText?: string;
}

type IconLibrary = {
  [key: string]: {
    lib:
    | typeof Fa
    | typeof Md
    | typeof Ai
    | typeof Bs
    | typeof Fi
    | typeof Bi
    | typeof Ri
    | typeof Io
    | typeof Io5
    | typeof Hi;
    prefix: string;
  };
};

const ICON_LIBRARIES: IconLibrary = {
  "Font Awesome": { lib: Fa, prefix: "Fa" },
  "Material Design": { lib: Md, prefix: "Md" },
  "Ant Design": { lib: Ai, prefix: "Ai" },
  Bootstrap: { lib: Bs, prefix: "Bs" },
  Feather: { lib: Fi, prefix: "Fi" },
  Boxicons: { lib: Bi, prefix: "Bi" },
  "Remix Icons": { lib: Ri, prefix: "Ri" },
  Ionicons: { lib: Io, prefix: "Io" },
  Heroicons: { lib: Hi, prefix: "Hi" },
};

const UniIconInput = forwardRef<HTMLInputElement, UniIconInputProps>(
  (
    {
      label,
      placeholder = "Select an icon",
      value = "",
      onChange,
      onBlur,
      className,
      isRequired,
      isDisabled,
      errorMessage,
      name,
      isInvalid,
      helperText,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedIcon, setSelectedIcon] = useState(value);
    const [selectedLibrary, setSelectedLibrary] = useState<string>("Font Awesome");

    useEffect(() => {
      setSelectedIcon(value);
    }, [value]);

    const filteredIcons = useMemo(() => {
      const { lib, prefix } = ICON_LIBRARIES[selectedLibrary];
      const icons = Object.entries(lib)
        .filter(([name]) => name.startsWith(prefix) && name.toLowerCase().includes(searchQuery.toLowerCase()))
        .slice(0, 100);

      return icons.map(([name, Icon]) => ({
        name,
        Icon,
      }));
    }, [searchQuery, selectedLibrary]);

    const handleIconSelect = useCallback(
      (iconName: string) => {
        const formattedName = formatIconNameForStorage(iconName);
        setSelectedIcon(formattedName);
        onChange?.({ target: { value: formattedName, name } });
        setIsOpen(false);
      },
      [onChange, name]
    );

    const displayValue = useMemo(() => formatIconNameForDisplay(selectedIcon), [selectedIcon]);

    return (
      <div className={`${className} w-full`}>
        <style>{popoverStyles}</style>
        {label && (
          <label className="block text-sm text-default-600 mb-1.5">
            {label}
            {isRequired && <span className="text-danger">*</span>}
          </label>
        )}
        <div className="flex gap-2">
          <Input
            ref={ref}
            name={name}
            value={displayValue}
            placeholder={placeholder}
            isReadOnly
            isDisabled={isDisabled}
            errorMessage={isInvalid ? errorMessage : undefined}
            description={helperText}
            onBlur={onBlur}
            startContent={
              selectedIcon && (
                <div className="flex items-center">
                  <Icon name={selectedIcon} className="h-5 w-5 mr-2" />
                </div>
              )
            }
            className="flex-1"
            isInvalid={isInvalid}
            color={isInvalid ? "danger" : "default"}
          />
          <Popover
            isOpen={isOpen}
            onOpenChange={setIsOpen}
            placement="bottom-end"
            showArrow={true}
            disableAnimation // Disable animations to prevent opacity transition issues
          >
            <PopoverTrigger>
              <Button
                isIconOnly
                variant="bordered"
                className="h-[40px]"
                isDisabled={isDisabled}
                color={isInvalid ? "danger" : "default"}>
                {selectedIcon ? <Icon name={selectedIcon} className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-screen max-w-[95vw] sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px] popover-content"
              style={{ pointerEvents: isOpen ? 'auto' : 'none' }}
            >
              <div className="p-2 sm:p-4 w-full">
                <div className="flex flex-col gap-2 sm:gap-4 w-full">
                  <Input
                    placeholder="Search icons..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    startContent={<Search className="h-4 w-4 text-default-400" />}
                    className="mb-2"
                    size="sm"
                  />
                  <Tabs
                    selectedKey={selectedLibrary}
                    onSelectionChange={(key) => {
                      setSelectedLibrary(key as string);
                      setSearchQuery("");
                    }}
                    className="mb-2 sm:mb-4"
                    variant="underlined"
                    size="sm"
                    classNames={{
                      tabList: "gap-2 sm:gap-4 max-w-full overflow-x-auto",
                      cursor: "w-full",
                    }}>
                    {Object.keys(ICON_LIBRARIES).map((libName) => (
                      <Tab key={libName} title={libName} className="px-2 sm:px-4" />
                    ))}
                  </Tabs>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-1 sm:gap-2 max-h-[300px] sm:max-h-[400px] overflow-y-auto p-1 sm:p-2">
                    {filteredIcons.length <= 0 && (
                      <div className="col-span-4 sm:col-span-6 md:col-span-8 lg:col-span-10 text-center text-default-500">
                        No icons found
                      </div>
                    )}
                    {filteredIcons.map(({ name, Icon: IconComponent }) => (
                      <Button
                        key={name}
                        isIconOnly
                        variant={selectedIcon === name ? "solid" : "light"}
                        className="h-8 w-8 sm:h-10 sm:w-10"
                        onPress={() => handleIconSelect(name)}
                        title={formatIconNameForDisplay(name)}
                        size="sm">
                        <IconComponent className="h-4 w-4 sm:h-5 sm:w-5" />
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    );
  }
);

UniIconInput.displayName = "UniIconInput";

export default UniIconInput;