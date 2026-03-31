import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Transition from './Transition';
import UserAvatar from '@components/UserAvatar';
import { useAuth, useLogout } from '@hooks/useUser';
import showToast from '@components/showToast';

interface UserMenuProps {
  align?: 'left' | 'right';
}

function UserMenu({ align }: UserMenuProps): React.ReactElement {
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const navigate = useNavigate();

  // Get user data using the useAuth hook - now directly returns the user data
  const { data: user, isLoading } = useAuth();

  // Get logout mutation
  const logoutMutation = useLogout();

  const trigger = useRef<HTMLButtonElement>(null);
  const dropdown = useRef<HTMLDivElement>(null);

  const handleSignOut = async (): Promise<void> => {
    try {
      await logoutMutation.mutateAsync();
      setDropdownOpen(false);
      showToast('Successfully signed out', 'success');
      navigate('/signin');
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'An error occurred during sign out';
      showToast(errorMessage, 'error');
    }
  };

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent): void => {
      if (!dropdown.current) return;
      if (
        !dropdownOpen ||
        dropdown.current.contains(target as Node) ||
        trigger.current?.contains(target as Node)
      )
        return;
      setDropdownOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent): void => {
      if (!dropdownOpen || keyCode !== 27) return;
      setDropdownOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  });

  if (isLoading) {
    return <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse"></div>;
  }

  return (
    <div className="relative inline-flex">
      <button
        ref={trigger}
        className="inline-flex justify-center items-center group"
        aria-haspopup="true"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        aria-expanded={dropdownOpen}
      >
        {user?.avatar ? (
          <img
            className="w-8 h-8 rounded-full object-fit"
            src={user.avatar}
            width="32"
            height="32"
            alt="User"
          />
        ) : (
          <UserAvatar
            userName={{
              name: {
                first: user?.name?.first || '',
                last: user?.name?.last || '',
              },
            }}
          />
        )}
        <div className="flex items-center truncate">
          <span className="capitalize truncate ml-2 text-sm font-medium text-gray-600 dark:text-gray-100 group-hover:text-gray-800 dark:group-hover:text-white">
            {user?.name?.first || 'not found'}
          </span>
          <svg
            className="w-3 h-3 shrink-0 ml-1 fill-current text-gray-400 dark:text-gray-500"
            viewBox="0 0 12 12"
          >
            <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
          </svg>
        </div>
      </button>

      <Transition
        className={`origin-top-right z-10 absolute top-full min-w-44 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 py-1.5 rounded-lg shadow-lg overflow-hidden mt-1 ${
          align === 'right' ? 'right-0' : 'left-0'
        }`}
        show={dropdownOpen}
        enter="transition ease-out duration-200 transform"
        enterStart="opacity-0 -translate-y-2"
        enterEnd="opacity-100 translate-y-0"
        leave="transition ease-out duration-200"
        leaveStart="opacity-100"
        leaveEnd="opacity-0"
      >
        <div
          ref={dropdown}
          onFocus={() => setDropdownOpen(true)}
          onBlur={() => setDropdownOpen(false)}
        >
          <div className="pt-0.5 pb-2 px-3 mb-1 border-b border-gray-200 dark:border-gray-700/60">
            <div className="capitalize font-medium text-gray-800 dark:text-gray-100">
              {user?.name?.first || 'not found'} {user?.name?.last}{' '}
              <span className="capitalize text-xs text-gray-500 dark:text-gray-400">
                ({user?.administrator ? 'Admin' : 'User'})
              </span>
            </div>

            <div className="capitalize text-xs text-gray-500 dark:text-gray-400">
              {user?.jobTitle?.map((title: string, i: number) => {
                return <p key={i}>{title}</p>;
              })}
            </div>
          </div>
          <ul>
            <li>
              <button
                className="font-medium text-sm text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 flex items-center py-1 px-3"
                onClick={handleSignOut}
                disabled={logoutMutation.isPending}
              >
                {logoutMutation.isPending ? 'Signing Out...' : 'Sign Out'}
              </button>
            </li>
          </ul>
        </div>
      </Transition>
    </div>
  );
}

export default UserMenu;
