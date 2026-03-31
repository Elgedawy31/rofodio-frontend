import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { X, FolderTree as FolderTreeIcon } from 'lucide-react';
import Container from "@rofodio/ui/container";
import CardContainer from "@rofodio/ui/card-container";
import FolderCard from '@/components/FolderCard';
import TeamCard from '@/components/TeamCard';
import FolderTree from '@/components/FolderTree';
import Info from '@/partials/dashboard/Info';
import MainHead from '@/partials/dashboard/MainHead';
import Search from '@/partials/dashboard/Search';
import StorageProgress from '@/partials/dashboard/StorageProgress';
import SuggestedFiles from '@/partials/dashboard/SuggestedFiles';

const folders = [
  {
    id: '1',
    name: 'Folder 1',
    size: '30',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    color: '#6A66B5',
    lastModified: '20/04/2025',
    location: 'C:/Users/abdallah/Downloads',
    type: 'folder' as const,
  },
  {
    id: '2',
    name: 'Folder 2',
    size: '30',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    color: '#EB9E22',
    lastModified: '20/04/2025',
    location: 'C:/Users/abdallah/Downloads',
    type: 'folder' as const,
  },
  {
    id: '3',
    name: 'Folder 3',
    size: '30',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    color: '#F368B0',
    lastModified: '20/04/2025',
    location: 'C:/Users/abdallah/Downloads',
    type: 'folder' as const,
  },
  {
    id: '4',
    name: 'Folder 4',
    size: '30',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    color: '#AA79FF',
    lastModified: '20/04/2025',
    location: 'C:/Users/abdallah/Downloads',
    type: 'folder' as const,
  },
  {
    id: '5',
    name: 'Folder 5',
    size: '30',
    owner: {
      name: {
        first: 'Manar',
        last: 'Ahmed',
      },
      initial: 'M',
    },
    color: '#5A9CFF',
    lastModified: '20/04/2025',
    location: 'C:/Users/abdallah/Downloads',
    type: 'folder' as const,
  },
];
function Dashboard(): React.ReactElement {
  const [showFolderTree, setShowFolderTree] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<any>(null);

  // Sample folder structure data for the selected folder
  const getFolderStructure = (folder: any) => {
    if (!folder) return [];

    return [
      {
        id: folder.id,
        name: folder.name,
        children: [
          {
            id: `${folder.id}-1`,
            name: 'Folder Name',
            children: [
              {
                id: `${folder.id}-1-1`,
                name: 'Folder Name',
                children: [],
              },
              {
                id: `${folder.id}-1-2`,
                name: 'Folder Name',
                children: [],
              },
              {
                id: `${folder.id}-1-3`,
                name: 'Folder Name',
                children: [
                  {
                    id: `${folder.id}-1-3-1`,
                    name: 'Folder',
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },
    ];
  };

  return (
    <Container>
      <div className="flex gap-2">
        <CardContainer className="!flex-1 space-y-6">
          <MainHead />
          <StorageProgress max="8.43GB" used="15 GB" progressValue={56.2} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(3)
              .fill(undefined)
              .map((item, i) => (
                <TeamCard
                  item={{
                    id: 4,
                    name: 'Team Plan',
                    size: 30,
                    owner: 'abdallah',
                    color: '#6A66B5',
                    lastModified: '20/04/2025',
                    location: 'C:/Users/abdallah/Downloads',
                    filesNum: 32,
                  }}
                />
              ))}
          </div>
          <div className="flex justify-between items-center gap-4">
            {' '}
            <Search /> <Info />
          </div>
          {/* recent folders  */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {folders.map((item, i) => (
              <FolderCard
                key={item.id}
                item={item}
                onClick={item => {
                  setSelectedFolder(item);
                  setShowFolderTree(true);
                  console.log(item);
                }}
              />
            ))}
          </div>
          <SuggestedFiles />
        </CardContainer>
        {showFolderTree && selectedFolder && (
          <AnimatePresence>
            <CardContainer className="!w-64  overflow-hidden pt-10">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FolderTreeIcon size={24} />
                  <p className="text-mainText dark:text-[#e5e7eb] text-lg font-medium">Folder Tree</p>
                </div>
                <X
                  className="cursor-pointer text-gray-500 hover:text-gray-700"
                  onClick={() => setShowFolderTree(false)}
                />
              </div>
              <div className="p-4 -ml-4">
                <FolderTree data={getFolderStructure(selectedFolder)} />
              </div>
            </CardContainer>
          </AnimatePresence>
        )}
      </div>
    </Container>
  );
}

export default Dashboard;
