import { Button, Popover, PopoverTrigger, PopoverContent, Tabs, Tab } from "@heroui/react";
import { Hash } from "lucide-react";
import { HandleSelectParamsProps } from "../client/Inputs/InputWithParams";
import { useState } from "react";

// Add global CSS to disable pointer events when closed
const popoverStyles = `
  [data-state="closed"] .popover-content {
    pointer-events: none;
    visibility: hidden;
  }
`;

const PARAMS = {
    Contact: {
        "Contact ID": "{{_id}}",
        "Title": "{{name.title}}",
        "First Name": "{{name.first}}",
        "Second Name": "{{name.second}}",
        "Last Name": "{{name.last}}",
        "Phone": "{{contacts.phone}}",
        "Email": "{{contacts.email}}",
        "Mobile": "{{contacts.mobile}}",
        "Work Phone": "{{contacts.work}}",
        "Representative Email": "{{representative.email}}",
        "Representative Title": "{{representative.name.title}}",
        "Representative First Name": "{{representative.name.first}}",
        "Representative Second Name": "{{representative.name.second}}",
        "Representative Last Name": "{{representative.name.last}}",
        "Representative Phone": "{{representative.contacts.phone}}",
        "Representative Mobile": "{{representative.contacts.mobile}}",
        "Representative Work Phone": "{{representative.contacts.work}}",
        "Address Line 1": "{{address.line1}}",
        "Address Line 2": "{{address.line2}}",
        "City": "{{address.city}}",
        "State": "{{address.state}}",
        "Country": "{{address.country}}",
        "Zip Code": "{{address.zipCode}}",
    },
    Project: {
        "Name": "{{name}}",
        "Type": "{{type}}",
        "Address Line 1": "{{address.line1}}",
        "Address Line 2": "{{address.line2}}",
        "City": "{{address.city}}",
        "State": "{{address.state}}",
        "Country": "{{address.country}}",
        "Zip Code": "{{address.zipCode}}",
        "Budget": "{{budget}}",
        "Start Date": "{{startDate}}",
        "Estimated End Date": "{{estimatedEndDate}}",
        "Team Members": "{{teamMembers}}",
        "Project Manager Title": "{{projectManager.user.name.title}}",
        "Project Manager First Name": "{{projectManager.user.name.first}}",
        "Project Manager Second Name": "{{projectManager.user.name.second}}",
        "Project Manager Last Name": "{{projectManager.user.name.last}}",
        "Project Manager Email": "{{projectManager.user.email}}",
        "Project Manager Phone": "{{projectManager.user.contacts.phone}}",
        "Project Manager Mobile": "{{projectManager.user.contacts.mobile}}",
        "Project Manager Position": "{{projectManager.position}}",
    },
    Job: {
        "Title": "{{title}}",
        "Budget": "{{budget}}",
        "Start Date": "{{startDate}}",
        "Estimated End Date": "{{estimatedEndDate}}",
        "Team Members": "{{teamMembers}}",
        "Team Manager Title": "{{teamManager.user.name.title}}",
        "Team Manager First Name": "{{teamManager.user.name.first}}",
        "Team Manager Second Name": "{{teamManager.user.name.second}}",
        "Team Manager Last Name": "{{teamManager.user.name.last}}",
        "Team Manager Email": "{{teamManager.user.contacts.email}}",
        "Team Manager Phone": "{{teamManager.user.contacts.phone}}",
        "Team Manager Mobile": "{{teamManager.user.contacts.mobile}}",
        "Team Manager Position": "{{teamManager.position}}",
    },
    // General: {
    //     "ID": "{{_id}}",
    //     "Created At": "{{createdAt}}",
    // },
};

interface ParamsListProps {
    onSelect: ({ param }: HandleSelectParamsProps) => void;
    buttonClassName?: string;
}

export function ParamsList({ onSelect, buttonClassName }: ParamsListProps) {
    // Add state to control the popover
    const [isOpen, setIsOpen] = useState(false);

    // Handle parameter selection and close the popover
    const handleParamSelect = (param: string) => {
        onSelect({ param });
        setIsOpen(false); // Close the popover after selection
    };

    return (
        <>
            <style>{popoverStyles}</style>
            <Popover
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                placement="left-end"
                disableAnimation // Disable animations to prevent opacity transition issues
            >
                <PopoverTrigger>
                    <Button isIconOnly size="sm" variant="light" className={buttonClassName}>
                        <Hash size={16} />
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className="popover-content"
                    style={{ pointerEvents: isOpen ? 'auto' : 'none' }}
                >
                    <div className="p-4 w-[400px] h-[400px] overflow-y-hidden">
                        <h4 className="text-sm font-semibold mb-2">Available Parameters</h4>
                        <Tabs aria-label="Parameter categories">
                            {Object.entries(PARAMS).map(([category, params]) => (
                                <Tab key={category} title={category}>
                                    <div className="space-y-2 py-2 h-[300px] overflow-scroll ">
                                        {Object.entries(params).map(([label, value]) => (
                                            <button
                                                key={value}
                                                className="w-full text-left p-2 hover:bg-content2 rounded-lg transition-colors"
                                                onClick={() => handleParamSelect(value)}>
                                                <div className="text-sm font-medium">{label}</div>
                                                <div className="text-xs text-default-500">{value}</div>
                                            </button>
                                        ))}
                                    </div>
                                </Tab>
                            ))}
                        </Tabs>
                    </div>
                </PopoverContent>
            </Popover>
        </>
    );
}
