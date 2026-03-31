import React from "react";
import { Button } from "@heroui/react";
import { ArrowLeft, LucideIcon, Plus } from "lucide-react";
import { COLORS } from "@rofodio/types/productivity-constants";
import { useNavigate } from "react-router-dom";

interface HeaderSelectProps {
  title: string;
  icon?: LucideIcon;
  count?: number;
  countSuffix?: string;
  buttonText?: string;
  buttonIcon?: LucideIcon;
  buttonColor?: string;
  showDropdown?: boolean;
  className?: string;
  onButtonClick?: () => void;
  options?: Array<{ value: string; label: string }>;
  selectedValues?: string[];
  onSelectionChange?: (values: string[]) => void;
  noBack?: boolean;
}

const HeaderSelect: React.FC<HeaderSelectProps> = ({
  title,
  icon: Icon,
  count,
  countSuffix = "project",
  buttonText = "Add Project",
  buttonIcon: ButtonIcon,
  className = "",
  onButtonClick,
  noBack,
}) => {
  const navigate = useNavigate();

  return (
    <div
      className={`w-full bg-white dark:bg-gray-800 rounded-2xl shadow-sm border-2 border-slate-100 dark:border-slate-700/60 px-1 py-5 flex items-center justify-between ${className}`}
    >
      <div className="flex items-center gap-4 flex-1">
        <div className="flex items-center gap-2 px-2">
          {!noBack && (
            <Button
              variant="light"
              startContent={<ArrowLeft className="w-4 h-4" />}
              onPress={() => navigate(-1)}
              className="text-default-500 hover:text-default-900"
              size="sm"
            >
              Back
            </Button>
          )}
          {Icon && <Icon className="w-5 h-5 text-gray-900 dark:text-white" />}
          <span className="font-bold text-lg">{title}</span>
          {count !== undefined && (
            <span className="text-sm text-gray-500">
              {count} {countSuffix}
            </span>
          )}
        </div>
      </div>

      {buttonText && (
        <Button
          className={`text-white  font-normal text-sm px-4 h-9`}
          // style={{ backgroundColor: COLORS.light.mainActions }}
          color="primary"
          radius="lg"
          startContent={
            ButtonIcon ? <ButtonIcon className="w-4 h-4" /> : <Plus />
          }
          onPress={onButtonClick}
        >
          {buttonText}
        </Button>
      )}
    </div>
  );
};

export default HeaderSelect;
