import React from 'react';

interface UserAvatarProps {
  userName: { name: { first: string; last: string } };
  width?: string;
  height?: string;
  textSize?: string;
  bgColor?: string;
}

export default function UserAvatar({
  userName,
  width = "w-8",
  height = "h-8",
  textSize = "text-md",
  bgColor = "bg-primary-500",
}: UserAvatarProps) {

  return (
    <div
      className={`${width} ${height} ${bgColor} bg-gradient-to-br rounded-full flex items-center justify-center flex-shrink-0`}
    >
      <span className={`text-white ${textSize} font-medium mt-[2px]`}>
        {userName?.name?.first ? userName?.name?.first[0] : ""}
        {userName?.name?.last ? userName?.name?.last[0] : ""}
      </span>
    </div>
  );
}
