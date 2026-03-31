import { Button } from "@heroui/react";
import { Mail, MessageSquare, type LucideIcon } from "lucide-react";
import { CommandType } from "@/pages/automation/tabs/procedures/types/commands";

interface CommandSelectorProps {
  isOpen?: boolean;
  onClose: () => void;
  onSelect: (command: CommandType) => void;
}

const AVAILABLE_COMMANDS: Array<{
  type: CommandType;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
}> = [
  {
    type: "SEND_EMAIL",
    label: "Send Email",
    description: "Send an email to a contact",
    icon: Mail,
    color: "text-blue-500",
  },
  {
    type: "SEND_SMS",
    label: "Send SMS",
    description: "Send an SMS to a contact",
    icon: MessageSquare,
    color: "text-green-500",
  },
];

export default function CommandSelector({ onSelect }: CommandSelectorProps) {
  return (
    <div className="space-y-2">
      {AVAILABLE_COMMANDS.map((command) => {
        const Icon = command.icon;
        return (
          <Button
            key={command.type}
            variant="flat"
            className="w-full justify-start h-auto py-3 px-4 hover:bg-default-100 group"
            onPress={() => onSelect(command.type)}>
            <div className="flex gap-3 items-start">
              <div className={`flex-shrink-0 ${command.color} group-hover:opacity-80 transition-opacity`}>
                <Icon size={20} strokeWidth={2} />
              </div>
              <div>
                <p className="text-sm font-medium text-left">{command.label}</p>
                <p className="text-xs text-default-500 text-left">{command.description}</p>
              </div>
            </div>
          </Button>
        );
      })}
      {AVAILABLE_COMMANDS.length === 0 && (
        <div className="text-center py-8 text-default-500">
          <p className="text-sm">No commands available</p>
          <p className="text-xs mt-1">Contact administrator to add commands</p>
        </div>
      )}
    </div>
  );
}
