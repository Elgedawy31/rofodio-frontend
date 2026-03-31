import React from "react";
import { Image, Grid } from "lucide-react";
import { Tooltip } from "@heroui/react";

interface MilestoneSwitchProps {
  isImageView: boolean;
  setIsImageView: (value: boolean) => void;
}

const MilestoneSwitch = ({
  isImageView,
  setIsImageView,
}: MilestoneSwitchProps) => {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-default-600">
        Display Preference
      </p>
      <div className="flex items-center justify-center">
        {/* Main Switch Container */}
        <div className="group relative flex p-0.5 bg-black/5 hover:bg-black/10 rounded-full transition-all duration-300">
          {/* Active Background Indicator */}
          <div
            className={`absolute h-8 w-8 rounded-full bg-white shadow-lg transition-all duration-500 ease-out
              ${isImageView ? "translate-x-0" : "translate-x-8"}`}
          />

          {/* Image Button */}
          <Tooltip 
            content="Show uploaded image in milestone" 
            placement="bottom"
            className="text-xs"
          >
            <button
              onClick={() => setIsImageView(true)}
              className={`relative z-10 h-8 w-8 flex items-center justify-center rounded-full transition-all duration-300
                ${
                  isImageView
                    ? "text-primary"
                    : "text-default-400 hover:text-default-600"
                }`}
            >
              <Image size={16} strokeWidth={2.5} />
            </button>
          </Tooltip>

          {/* Icon Button */}
          <Tooltip 
            content="Show selected icon in milestone" 
            placement="bottom"
            className="text-xs"
          >
            <button
              onClick={() => setIsImageView(false)}
              className={`relative z-10 h-8 w-8 flex items-center justify-center rounded-full transition-all duration-300
                ${
                  !isImageView
                    ? "text-primary"
                    : "text-default-400 hover:text-default-600"
                }`}
            >
              <Grid size={16} strokeWidth={2.5} />
            </button>
          </Tooltip>

          {/* Active State Glow */}
          <div
            className={`absolute inset-0 rounded-full transition-opacity duration-300
              ${isImageView ? "opacity-100" : "opacity-0"} 
              bg-gradient-to-r from-primary/10 to-primary/20 blur-xl`}
          />
        </div>
      </div>
      <p className="text-xs text-default-400 text-center">
        Choose what to display in the milestone step
      </p>
    </div>
  );
};

export default MilestoneSwitch;
