import React from "react";
import { Phone, Video, Mail } from "lucide-react";

const ICONS = {
  phone: Phone,
  video: Video,
  email: Mail,
};
// Define all possible icon names
type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 24,
  color = "currentColor",
  className = "",
}) => {
  const IconComponent = ICONS[name];

  return (
    <div className="inline-flex items-center justify-center">
      <IconComponent size={size} color={color} className={className} />
    </div>
  );
};
