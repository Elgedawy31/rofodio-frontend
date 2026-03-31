import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SidebarLinks from './SidebarLinks';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  variant?: string;
}

function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const location = useLocation();
  const trigger = useRef<HTMLInputElement>(null);
  const sidebar = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const storedSidebarExpanded = localStorage.getItem('sidebar-expanded');
  const [sidebarExpanded, setSidebarExpanded] = useState(storedSidebarExpanded === null ? false : storedSidebarExpanded === 'true');
  const { data: user } = useCurrentUser({});

  const isLgScreen = useMediaQuery('(min-width: 1024px)');
  useEffect(() => {
    if (isLgScreen) {
      setSidebarExpanded(true);
    } else {
      setSidebarExpanded(false);
    }
  }, [isLgScreen]);

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: { target: any }) => {
      if (!sidebar.current || !trigger.current) return;
      if (!sidebarOpen || sidebar.current.contains(target) || trigger.current.contains(target)) return;
      setSidebarOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: { keyCode: number }) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  });

  useEffect(() => {
    localStorage.setItem('sidebar-expanded', `${sidebarExpanded}`);
    if (sidebarExpanded) {
      document.querySelector('body')?.classList.add('sidebar-expanded');
    } else {
      document.querySelector('body')?.classList.remove('sidebar-expanded');
    }
  }, [sidebarExpanded]);

  useEffect(() => {
    if (location.pathname === '/teamApp') {
      navigate('/teamApp/dashboard');
    }
  }, [location.pathname, navigate]);

  return (
    <div className="h-full">
      {/* Sidebar backdrop (mobile only) */}
      <div
        className={`fixed inset-0 bg-gray-900 bg-opacity-30 z-40 lg:hidden lg:z-auto transition-opacity duration-200 ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}></div>

      {/* Sidebar */}
      <div
        id="sidebar"
        ref={sidebar}
        className={`flex flex-col bg-[#2A1F3D] dark:bg-gray-800/90 absolute z-40 left-0 top-0 lg:static lg:left-auto
            lg:top-auto lg:translate-x-0 h-[100dvh] overflow-y-scroll lg:overflow-y-auto no-scrollbar w-72 lg:w-72
            shrink-0 transition-all duration-200 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-72'}
          `}>
        {/* Logo Section */}
        <div className="px-6 py-6">
          <img src="/_/adminpanel/Logo.svg" alt="DEV GLOBAL" className="h-12 w-auto object-contain" />
        </div>

        {/* Navigation */}
        <div className="flex-1 px-6">
          <SidebarLinks
            // isWorkspaceAdmin={user?.isWorkspaceAdmin || false}
            isWorkspaceAdmin={true}
            setSidebarOpen={setSidebarOpen}
            sidebarExpanded={sidebarExpanded}
            setSidebarExpanded={setSidebarExpanded}
          />
        </div>

        {/* User Profile Section */}
        <div className="px-6 py-4 border-t border-gray-600">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
              <span className="text-white font-semibold text-sm">SA</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium text-sm truncate">{user?.firstName + ' ' + user?.lastName}</p>
              <p className="text-gray-400 text-xs truncate">superadmin@devglobal.com</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
