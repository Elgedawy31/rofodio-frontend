import React, { useState } from "react";

function SidebarLinkGroup({ children, activecondition, sidebarExpanded }: { children: any, activecondition: boolean, sidebarExpanded: boolean }) {
  const [open, setOpen] = useState(activecondition);

  const handleClick = () => {
    setOpen(!open);
  };

  return (
    <li
      className={`${sidebarExpanded ? 'pl-4 pr-3' : 'pl-2'}  py-2 rounded-lg mb-0.5 last:mb-0 bg-[linear-gradient(135deg,var(--tw-gradient-stops))] ${activecondition &&
        "from-primary-500/[0.12] dark:from-primary-500/[0.24] to-primary-500/[0.04]"
        }`}
    >
      {children(handleClick, open)}
    </li>
  );
}

export default SidebarLinkGroup;
