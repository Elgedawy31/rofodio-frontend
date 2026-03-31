import React from "react";

import { motion, useAnimation } from "framer-motion";
import { Icon } from "../../tempUtils/iconUtils";
import { Step } from "../../tempUtils/milestone.type";
import { COLORS } from "../../../UiTypes";

function truncateText(
  text: string,
  maxLength: number = 50,
  ellipsis: string = '...'
): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;

  return text.slice(0, maxLength - ellipsis.length).trim() + ellipsis;
}

interface MilestoneStepProps {
  step: Step;
  index: number;
  isActive?: boolean;
  onDragStart: () => void;
  onDrag: (event: any, info: any) => void;
  onDragEnd: (event: any, info: any) => void;
}

const MilestoneStep: React.FC<MilestoneStepProps> = ({ step, index, onDragStart, onDrag, onDragEnd }) => {
  const controls = useAnimation();
  return (
    <motion.div className="relative" whileHover="hover" initial="rest" animate="rest">
      <div
        className={`absolute py-5 ${index % 2 === 0 ? "top-[66%]" : "top-[37%]"
          } left-[80%] transform -translate-y-1/2 text-[.5rem] text-gray-500`}>
        <div className={`relative p-1 flex-center bg-${COLORS.light.mainBackground}`}>
          <div
            className={`absolute h-10 -top-10 inset-x-0 bg-gradient-to-t from-${COLORS.light.mainBackground} to-transparent`}></div>
          <div
            className={`absolute h-10 -bottom-10 inset-x-0 bg-gradient-to-b from-${COLORS.light.mainBackground} to-transparent`}></div>
          <div className="relative z-10 text-primary-800 font-semibold">{step.date}</div>
        </div>
      </div>
      <div
        className={`w-32 py-10 flex flex-col items-center border-3 border-primary-600 rounded-full ${index % 2 === 0 ? "border-t-0 border-l-0 border-r-0" : "border-b-0 border-r-0 border-l-0"
          } -z-50`}>
        <div className={`flex flex-col items-center ${index % 2 === 0 ? "translate-y-7" : "-translate-y-7"}`}>
          {index % 2 === 0 && (
            <motion.div
              className="text-[11px] text-gray-600 dark:text-white font-bold mb-2 whitespace-nowrap overflow-hidden"
              variants={{
                rest: {
                  y: -20,
                  opacity: 0,
                  transition: { duration: 0.3, ease: "easeOut" },
                },
                hover: {
                  y: 0,
                  opacity: 1,
                  transition: { duration: 0.3, ease: "easeOut" },
                },
              }}>
              {truncateText(step.label, 25)}
            </motion.div>
          )}
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.1}
            dragMomentum={false}
            onDragStart={onDragStart}
            onDrag={onDrag}
            onDragEnd={onDragEnd}
            whileDrag={{ scale: 1.1, cursor: "grabbing" }}
            whileHover={{ cursor: "grab" }}
            animate={controls}
            className={`w-16 h-16 rounded-full flex items-center justify-center relative touch-none ${step.completed ? "ring-2 ring-success-500 ring-offset-2" : ""
              }`}
            style={{ backgroundColor: step.style.bgColor }}>
            <div
              className={`absolute inset-0 rounded-full transition-all duration-200 ${step.completed
                ? "bg-success-500/10 hover:bg-success-500/20"
                : "bg-black bg-opacity-0 hover:bg-opacity-10"
                }`}
            />
            {step.activeView === "image" && step.image ? (
              <img
                src={step.image.url}
                alt={step.label}
                className="w-16 h-16 rounded-full pointer-events-none object-contain"
              />
            ) : step.style.icon ? (
              <div className="pointer-events-none" style={{ color: step.style.color }}>
                <Icon name={step.style.icon} className="h-5 w-5" />
              </div>
            ) : (
              <div className="text-white font-medium text-sm pointer-events-none" style={{ color: step.style.color }}>
                {step.shortName}
              </div>
            )}
          </motion.div>
          {index % 2 !== 0 && (
            <motion.div
              className="text-[11px] text-gray-600 dark:text-white font-bold mt-2 whitespace-nowrap overflow-hidden"
              variants={{
                rest: {
                  y: 20,
                  opacity: 0,
                  transition: { duration: 0.3, ease: "easeOut" },
                },
                hover: {
                  y: 0,
                  opacity: 1,
                  transition: { duration: 0.3, ease: "easeOut" },
                },
              }}>
              {truncateText(step.label, 25)}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(MilestoneStep);
