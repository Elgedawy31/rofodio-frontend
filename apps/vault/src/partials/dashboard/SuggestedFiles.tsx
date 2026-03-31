import { useEffect, useState } from 'react';
import ToggleView from './ToggleView';
import FileCard from '@/components/FileCard';
import UniTable from '@/components/UniTable';
import type { FileItem } from '@/components/UniTable';

const files: FileItem[] = [
  {
    id: '1',
    name: 'file1',
    size: '25 MB',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    lastModified: '15/04/2025',
    location: 'C:/Users/john/Downloads',
    type: 'pdf',
  },
  {
    id: '2',
    name: 'file2',
    size: '30 MB',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    lastModified: '16/04/2025',
    location: 'C:/Users/jane/Documents',
    type: 'word',
  },
  {
    id: '3',
    name: 'file3',
    size: '15 MB',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    lastModified: '17/04/2025',
    location: 'C:/Users/abdallah/Downloads',
    type: 'excel',
  },
  {
    id: '4',
    name: 'file4',
    size: '40 MB',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    lastModified: '18/04/2025',
    location: 'C:/Users/susan/Documents',
    type: 'ppt',
  },
  {
    id: '5',
    name: 'file5',
    size: '12 Mb',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    lastModified: '19/04/2025',
    location: 'C:/Users/alex/Pictures',
    type: 'image',
    img: 'image',
  },
  {
    id: '6',
    name: 'file6',
    size: '50 MB',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    lastModified: '20/04/2025',
    location: 'C:/Users/maria/Videos',
    type: 'video',
  },
  {
    id: '7',
    name: 'file7',
    size: '10 MB',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    lastModified: '21/04/2025',
    location: 'C:/Users/abdallah/Downloads',
    type: 'audio',
  },
  {
    id: '8',
    name: 'file8',
    size: '20 MB',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    lastModified: '22/04/2025',
    location: 'C:/Users/jack/Sheets',
    type: 'sheet',
  },
];

const SuggestedFiles = () => {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [selectMode, setSelectMode] = useState<boolean>(false);

  const handleSelectFile = (fileId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedFiles(prevSelected => [...prevSelected, fileId]);
    } else {
      setSelectedFiles(prevSelected => prevSelected.filter(id => id !== fileId));
    }
  };

  useEffect(() => {
    if (selectedFiles?.length > 0) {
      setSelectMode(true);
    } else {
      setSelectMode(false);
    }
  }, [selectedFiles]);
  return (
    <>
      <div className="flex justify-between items-center">
        <h2 className="text-mainText dark:text-[#e5e7eb] font-semibold text-xl">Suggested Files</h2>
        <ToggleView view={view} setView={setView} />
      </div>
      {view === 'grid' ? (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {files.map((item, i) => (
            <FileCard
              key={i}
              selectMode={selectMode}
              selectable={false}
              selectedFiles={selectedFiles}
              handleSelect={(item, isSelected) => {
                handleSelectFile(String(item?.id), isSelected);
              }}
              item={item}
            />
          ))}
        </div>
      ) : (
        <UniTable
          files={files}
          initialSortField="name"
          initialSortDirection="asc"
          showCheckbox={false}
        />
      )}
    </>
  );
};

export default SuggestedFiles;
