import React from "react";
import { H1, P1 } from '../Typography';
import { Button } from "@heroui/button"
import { ArrowUpDown, ListFilter } from 'lucide-react'

interface TabHeaderProps {
  title: string;
  subtitle?: string;
  buttonProps?: {
    label: string;
    onClick: () => void;
    className?: string;
  };
  showFilters?: boolean;
  onFilterClick?: () => void;
  onSortClick?: () => void;
}

function TabHeader({
  title,
  subtitle = 'Recent items in last month',
  buttonProps,
  showFilters = true,
  onFilterClick,
  onSortClick
}: TabHeaderProps) {
  return (
    <>
      <div className="flex items-center justify-between">
        <H1>{title}</H1>

        {buttonProps && (
          <Button
            radius="full"
            className={`h-10 w-[166px] bg-primary text-white text-base rounded-[30px] ${buttonProps.className || ''}`}
            onPress={buttonProps.onClick}
            color="primary"
          >
            {buttonProps.label}
          </Button>
        )}
      </div>
      {/* filter  */}
      {showFilters && (
        <div className="flex items-center justify-between px-2 mb-6">
          <P1>{subtitle}</P1>
          <div className="flex gap-4">
            <div
              onClick={onFilterClick}
              className="flex items-center justify-center w-8 h-8 bg-[#EBF3FF] hover:bg-[#ebedff] cursor-pointer group transition-colors rounded-full"
            >
              <ListFilter className="w-4 h-4 text-gray-600 group-hover:scale-[1.1] transition-transform" />
            </div>
            <div
              onClick={onSortClick}
              className="flex items-center justify-center w-8 h-8 bg-[#EBF3FF] hover:bg-[#ebedff] cursor-pointer group transition-colors rounded-full"
            >
              <ArrowUpDown className="w-4 h-4 text-gray-600 group-hover:scale-[1.1] transition-transform" />
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default TabHeader