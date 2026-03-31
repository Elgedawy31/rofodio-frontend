import React from 'react';
import { Button, Popover, PopoverTrigger, PopoverContent, Input } from "@heroui/react";
import { Link as LinkIcon, X, Check } from 'lucide-react';
import { LinkPopoverProps } from './types';

// Link popover component
export const LinkPopover: React.FC<LinkPopoverProps> = ({
  isOpen,
  onOpenChange,
  url,
  setUrl,
  selectedText,
  isActive,
  onRemove,
  onCancel,
  onSave,
  portalContainer,
}) => (
  <Popover 
    isOpen={isOpen} 
    onOpenChange={onOpenChange}
    placement="bottom"
    portalContainer={portalContainer || undefined}
  >
    <PopoverTrigger>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        className={isActive ? 'bg-gray-200 dark:bg-gray-700' : ''}
      >
        <LinkIcon size={18} />
      </Button>
    </PopoverTrigger>
    <PopoverContent>
      <div className="p-2 w-72">
        <h3 className="text-sm font-medium mb-2">
          {isActive ? 'Edit link' : 'Add link'}
        </h3>
        
        {selectedText && (
          <div className="mb-2 text-sm text-gray-600 dark:text-gray-400">
            Text: {selectedText}
          </div>
        )}
        
        <Input
          label="URL"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="mb-3"
          variant="bordered"
          size="sm"
          autoFocus
        />
        
        <div className="flex justify-between">
          {isActive && (
            <Button
              size="sm"
              color="danger"
              variant="flat"
              onPress={onRemove}
              startContent={<X size={16} />}
            >
              Remove
            </Button>
          )}
          
          <div className="flex gap-2 ml-auto">
            <Button
              size="sm"
              variant="flat"
              onPress={onCancel}
            >
              Cancel
            </Button>
            
            <Button
              size="sm"
              color="primary"
              onPress={onSave}
              startContent={<Check size={16} />}
            >
              {isActive ? 'Update' : 'Add'}
            </Button>
          </div>
        </div>
      </div>
    </PopoverContent>
  </Popover>
);
