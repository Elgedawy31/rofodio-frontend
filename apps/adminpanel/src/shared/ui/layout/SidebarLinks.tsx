import React, { useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Users, CreditCard, FileText, HelpCircle } from 'lucide-react';

interface SidebarLinksProps {
  isWorkspaceAdmin?: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSidebarExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  sidebarExpanded: boolean;
}

interface LinkItem {
  name: string;
  icon: React.ReactNode;
  path: string;
  exact: boolean;
}

const iconSize = 18;

const menuLinks = [
  {
    name: 'Dashboard',
    icon: <LayoutDashboard size={iconSize} />,
    path: '/dashboard',
    exact: true,
  },
  {
    name: 'Workspaces',
    icon: <Briefcase size={iconSize} />,
    path: '/workspaces',
    exact: true,
  },
  {
    name: 'Users and roles',
    icon: <Users size={iconSize} />,
    path: '/users',
    exact: true,
  },
  {
    name: 'Billing',
    icon: <CreditCard size={iconSize} />,
    path: '/billing',
    exact: true,
  },
  {
    name: 'plans',
    icon: <FileText size={iconSize} />,
    path: '/plans',
    exact: true,
  },
  {
    name: 'Support',
    icon: <HelpCircle size={iconSize} />,
    path: '/support',
    exact: true,
  },
];

const SidebarLinks = ({ setSidebarOpen }: SidebarLinksProps) => {
  const { pathname } = useLocation();
  const handleLinkClick = useCallback(async () => {
    if (window.innerWidth < 1025) {
      setSidebarOpen(false);
    }
  }, [setSidebarOpen]);

  const renderLinkItem = (item: LinkItem, index: number, isActive: boolean) => {
    return (
      <li key={index} className="mb-1 relative">
        {/* Orange left border indicator for active item */}
        {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-orange-500 rounded-r"></div>}
        <NavLink
          end={item.exact}
          to={item.path}
          onClick={handleLinkClick}
          className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200 ${
            isActive ? 'text-orange-500' : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
          }`}>
          {React.isValidElement<{ className?: string }>(item.icon) ? (
            React.cloneElement(item.icon, {
              className: `mr-3 ${isActive ? 'text-orange-500' : 'text-gray-400'}`,
            })
          ) : (
            <span className="mr-3">{item.icon}</span>
          )}
          <span>{item.name}</span>
        </NavLink>
      </li>
    );
  };

  return (
    <div className="space-y-8">
      {/* MENU Section */}
      <div>
        <ul className="space-y-1 mt-4">
          {menuLinks.map((item, index) => {
            const isActive = pathname === item.path || pathname.startsWith(item.path);
            return renderLinkItem(item, index, isActive);
          })}
        </ul>
      </div>
    </div>
  );
};

export default SidebarLinks;
