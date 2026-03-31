import React from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Button } from "@heroui/react";
import { Trash2, Plus, Milestone } from "lucide-react";
import {
    IoMailOutline,
    IoFlagOutline,
    IoTimeOutline,
    IoBriefcaseOutline,
    IoTimerOutline,
    IoCloseCircle,
} from "react-icons/io5";
import {
    RiMessage2Line,
    RiUserAddLine,
    RiExchangeDollarLine,
    RiUserReceived2Line,
    RiPriceTag3Line,
} from "react-icons/ri";
import { TbStatusChange, TbExchange } from "react-icons/tb";
import { HiOutlineDocumentCheck, HiOutlineChatBubbleLeftRight, HiOutlineTag } from "react-icons/hi2";

import { COMMAND_CONFIGS, type CommandType } from "@/pages/automation/tabs/procedures/types/commands";
import { IoIosCheckmarkCircle } from "react-icons/io";

// Create a wrapper for remove icons that shows a red X overlay
const RemoveIconWrapper = ({ children }: { children: React.ReactNode }) => (
    <div className="relative">
        {children}
        <div className="absolute -top-1.5 -right-1.5">
            <IoCloseCircle size={16} className="text-danger fill-red-600" />
        </div>
    </div>
);

export const COMMAND_ICONS: Record<CommandType, React.ReactNode> = {
    SEND_EMAIL: <IoMailOutline size={20} />,
    SEND_SMS: <RiMessage2Line size={20} />,
    CREATE_TASK: <HiOutlineDocumentCheck size={20} />,
    ADD_TAG: <RiPriceTag3Line size={20} />,
    REMOVE_TAG: (
        <RemoveIconWrapper>
            <HiOutlineTag size={20} />
        </RemoveIconWrapper>
    ),
    ADD_STATUS: <IoFlagOutline size={20} />,
    REMOVE_STATUS: (
        <RemoveIconWrapper>
            <IoFlagOutline size={20} />
        </RemoveIconWrapper>
    ),
    CREATE_CHARGE: <RiExchangeDollarLine size={20} />,
    CREATE_TRANSACTION: <TbExchange size={20} />,
    ASSIGN_REPRESENTATIVE: <RiUserAddLine size={20} />,
    ACHIEVE_MILESTONE: (
        <div className="relative">
            <Milestone size={20} />
            <div className="absolute -top-1.5 -right-1.5">
                <IoIosCheckmarkCircle size={16} className="text-green-700 fill-green-600" />
            </div>
        </div>
    ),
    REMOVE_MILESTONE: (
        <RemoveIconWrapper>
            <Milestone size={20} />
        </RemoveIconWrapper>
    ),
    REQUEST_REVIEW: <HiOutlineChatBubbleLeftRight size={20} />,
    ADD_DELAY: <IoTimeOutline size={20} />,
    ASSIGN_REP: <RiUserReceived2Line size={20} />,
    ADD_MILESTONE: <Milestone size={20} />,
    CHANGE_TYPE: <TbStatusChange size={20} />,
    CREATE_JOB: <IoBriefcaseOutline size={20} />,
    SET_TIMER: <IoTimerOutline size={20} />
};

interface CommandNodeProps extends NodeProps {
    data: {
        metadata: Record<string, unknown>;
        isActive?: boolean;
    };
}

export function CommandNode({ type, id, data }: CommandNodeProps) {
    const commandType = type as CommandType;
    const config = COMMAND_CONFIGS[commandType];
    const icon = COMMAND_ICONS[commandType] || <Plus size={20} />;

    // Only use data.isActive for determining active state, not selected
    const isActive = data?.isActive;

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        const event = new CustomEvent("nodeDelete", { detail: { nodeId: id } });
        window.dispatchEvent(event);
    };

    // Define handle styles for connection points
    const handleStyle = {
        width: 6,
        height: 6,
        background: "transparent",
        borderRadius: "50%",
        zIndex: 1,
    };

    return (
        <div className={`group relative ${isActive ? "scale-110" : ""}`}>
            {/* Handle on each side - each handle can be both source and target */}
            <Handle
                type="target"
                position={Position.Top}
                id="top-target"
                style={handleStyle}
                className="!bg-transparent !border-0 border-transparent group-hover:!bg-white group-hover:dark:!bg-slate-800 group-hover:dark:!border-slate-800"
            />
            <Handle
                type="source"
                position={Position.Top}
                id="top-source"
                style={handleStyle}
                className="!bg-transparent !border-0 border-transparent group-hover:!bg-white group-hover:dark:!bg-slate-800 group-hover:dark:!border-slate-800"
            />

            <Handle
                type="target"
                position={Position.Right}
                id="right-target"
                style={handleStyle}
                className="!bg-transparent !border-0 border-transparent group-hover:!bg-white group-hover:dark:!bg-slate-800 group-hover:dark:!border-slate-800"
            />
            <Handle
                type="source"
                position={Position.Right}
                id="right-source"
                style={handleStyle}
                className="!bg-transparent !border-0 border-transparent group-hover:!bg-white group-hover:dark:!bg-slate-800 group-hover:dark:!border-slate-800"
            />

            <Handle
                type="target"
                position={Position.Bottom}
                id="bottom-target"
                style={handleStyle}
                className="!bg-transparent !border-0 border-transparent group-hover:!bg-white group-hover:dark:!bg-slate-800 group-hover:dark:!border-slate-800"
            />
            <Handle
                type="source"
                position={Position.Bottom}
                id="bottom-source"
                style={handleStyle}
                className="!bg-transparent !border-0 border-transparent group-hover:!bg-white group-hover:dark:!bg-slate-800 group-hover:dark:!border-slate-800"
            />

            <Handle
                type="target"
                position={Position.Left}
                id="left-target"
                style={handleStyle}
                className="!bg-transparent !border-0 border-transparent group-hover:!bg-white group-hover:dark:!bg-slate-800 group-hover:dark:!border-slate-800"
            />
            <Handle
                type="source"
                position={Position.Left}
                id="left-source"
                style={handleStyle}
                className="!bg-transparent !border-0 border-transparent group-hover:!bg-white group-hover:dark:!bg-slate-800 group-hover:dark:!border-slate-800"
            />

            {/* Node body with active state styling */}
            <div
                className={`relative w-14 h-14 rounded-s-large dark:bg-white bg-slate-700 !text-black dark:!text-white flex items-center justify-center shadow-none transition-all outline-1 outline-dashed outline-none outline-offset-2
          ${isActive ? "scale-105 outline-primary animate-pulse" : ""}`}>
                <div className="dark:!text-black !text-white">{icon}</div>

                {/* Delete button */}
                <Button
                    isIconOnly
                    size="sm"
                    color="danger"
                    variant="flat"
                    className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={handleDelete}>
                    <Trash2 size={14} />
                </Button>

                {/* Label - always visible for active nodes */}
                <div
                    className={`absolute -bottom-4 left-1/2 -translate-x-1/2 text-[7px] font-medium whitespace-nowrap transition-opacity
          ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                    {config?.label}
                </div>
            </div>
        </div>
    );
}
