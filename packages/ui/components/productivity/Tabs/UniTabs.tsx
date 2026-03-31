"use client";

import { Tabs, Tab } from "@heroui/react";
import React from "react";

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface UniTabsProps {
  items: TabItem[];
  selectedKey: string;
  onSelectionChange: (key: string) => void;
  onNewClick: () => void;
  variant?: "solid" | "underlined" | "bordered";
  color?:
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger";
  radius?: "none" | "sm" | "md" | "lg" | "full";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

export default function UniTabs({
  items,
  selectedKey,
  onSelectionChange,
  onNewClick,
  variant = "solid",
  color = "primary",
  radius = "md",
  size = "md",
  fullWidth = false,
}: UniTabsProps) {
  const handleSelectionChange = (key: React.Key) => {
    onSelectionChange(key.toString());
    onNewClick();
  };

  return (
    <div className="w-full overflow-hidden">
      <style>
        {`
          .scrollbar-hide {
            -ms-overflow-style: none;  /* IE and Edge */
            scrollbar-width: none;  /* Firefox */
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none;  /* Chrome, Safari and Opera */
          }
        `}
      </style>
      <Tabs
        selectedKey={selectedKey}
        onSelectionChange={handleSelectionChange}
        variant={variant}
        color={color}
        radius={radius}
        size={size}
        fullWidth={fullWidth}
        aria-label="Tabs"
        classNames={{
          base: "w-full",
          tabList: "gap-6 overflow-x-auto scrollbar-hide flex-nowrap",
          cursor: "w-full dark:bg-primary-300",
          tab: "max-w-fit px-0 h-12 flex-shrink-0",
          tabContent:
            "group-data-[selected=true]:text-primary dark:group-data-[selected=true]:text-primary-300 whitespace-nowrap",
        }}
      >
        {items.map((item) => (
          <Tab key={item.id} title={item.label} />
        ))}
      </Tabs>
    </div>
  );
}
