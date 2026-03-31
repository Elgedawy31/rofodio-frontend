import React, { MouseEvent } from 'react';
import { Accordion, AccordionItem } from "@heroui/react";
import { Variable } from "lucide-react";
import { useParamInsertion } from '@/hooks/useParamInsertion';
import { useProcedure } from '@/contexts/ProcedureContext';

const PARAM_GROUPS = [
  {
    title: "Contact",
    icon: "👤",
    color: "text-blue-500",
    params: [
      { name: "contact.name", description: "Contact's full name" },
      { name: "contact.email", description: "Contact's email address" },
      { name: "contact.phone", description: "Contact's phone number" },
      { name: "contact.company", description: "Contact's company name" },
      { name: "contact.title", description: "Contact's job title" },
    ],
  },
  {
    title: "Company",
    icon: "🏢",
    color: "text-violet-500",
    params: [
      { name: "company.name", description: "Company name" },
      { name: "company.website", description: "Company website" },
      { name: "company.industry", description: "Company industry" },
      { name: "company.size", description: "Company size" },
      { name: "company.revenue", description: "Company annual revenue" },
    ],
  },
  {
    title: "Deal",
    icon: "💰",
    color: "text-green-500",
    params: [
      { name: "deal.title", description: "Deal title" },
      { name: "deal.value", description: "Deal value" },
      { name: "deal.stage", description: "Deal stage" },
      { name: "deal.owner", description: "Deal owner" },
      { name: "deal.close_date", description: "Expected close date" },
    ],
  },
  {
    title: "System",
    icon: "⚙️",
    color: "text-yellow-500",
    params: [
      { name: "system.date", description: "Current date" },
      { name: "system.time", description: "Current time" },
      { name: "system.user", description: "Current user" },
      { name: "system.timezone", description: "System timezone" },
    ],
  },
];

export default function ParamsList() {
  const { insertParam } = useParamInsertion();
  const { lastFocusedInput } = useProcedure();

  const handleParamClick = (e: MouseEvent, paramName: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (lastFocusedInput) {
      insertParam(paramName);
    }
  };

  return (
    <Accordion
      variant="shadow"
      className="p-0"
      itemClasses={{
        base: "py-0 w-full",
        title: "font-normal text-sm",
        trigger: "px-3 py-2 data-[hover=true]:bg-default-100 flex gap-2 items-center",
        indicator: "text-default-400",
        content: "pt-1 pb-3",
      }}
      selectionMode="multiple"
      defaultExpandedKeys={["Contact"]}
    >
      {PARAM_GROUPS.map((group) => (
        <AccordionItem 
          key={group.title} 
          aria-label={group.title}
          title={
            <div className="flex items-center gap-2">
              <span className="text-base">{group.icon}</span>
              <span className={group.color}>{group.title}</span>
            </div>
          }
        >
          <div className="space-y-1 px-2">
            {group.params.map((param) => (
              <div
                key={param.name}
                className={`flex items-start gap-2 p-2 rounded-lg hover:bg-default-100 cursor-pointer transition-colors group ${!lastFocusedInput ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={(e) => handleParamClick(e, param.name)}
                title={lastFocusedInput ? param.description : "Select an input field first"}
              >
                <Variable 
                  size={16} 
                  className={`mt-0.5 ${group.color} opacity-75 group-hover:opacity-100 transition-opacity`}
                />
                <div>
                  <p className="text-sm font-medium group-hover:text-primary transition-colors">
                    {param.name}
                  </p>
                  <p className="text-xs text-default-500">
                    {param.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
