import React from 'react';
import { Info } from 'lucide-react';
import ToggleView from '../dashboard/ToggleView';

interface FilesHeaderProps {
  title: string;
  currentView?: 'grid' | 'list';
  onViewChange: React.Dispatch<React.SetStateAction<'grid' | 'list'>>;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const FilesHeader: React.FC<FilesHeaderProps> = ({
  title,
  currentView,
  onViewChange,
  Icon
}) => {
  return (
    <div className="flex justify-between items-center w-full">
      <div className="flex items-center">
        {<Icon className="w-8 h-8 mr-2 text-gray-800 dark:text-gray-200" />}
        <h1 className="text-2xl text-mainText dark:text-[#e5e7eb] font-semibold">{title}</h1>
      </div>

      {currentView && <div className="flex items-center">
        <ToggleView view={currentView} setView={onViewChange} />
        <button
          className="ml-4 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Information"
        >
          <Info className="w-5 h-5" />
        </button>
      </div>}
    </div>
  );
};

export default FilesHeader;
