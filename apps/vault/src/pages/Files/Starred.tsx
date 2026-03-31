import { useState } from 'react';
import FilesHeader from '../../partials/files/FilesHeader';
import FilesSelects from '@/partials/files/FilesSelects';
import type { SelectValues, SelectOption } from '@/partials/files/FilesSelects';
import FileInputs from '@/partials/files/FileInputs';
import FilesAllItemsHeader from '@/partials/files/FilesAllItemsHeader';
import UniTable from '@/components/UniTable';
import type { FileItem } from '@/components/UniTable';
import { Star } from 'lucide-react';
import CardContainer from "@rofodio/ui/card-container";
import FolderCard from '@/components/FolderCard';
import FileCard from '@/components/FileCard';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import Container from '@rofodio/ui/container';

// Define folder item interface
interface FolderItem {
  id: number;
  name: string;
  owner: string;
  location: string;
  lastModified?: string;
  color: string;
  size: number;
  dateStarred: string;
}

// Define file item interface for FileCard
interface FileCardItem {
  id: number;
  name: string;
  owner: string;
  location: string;
  lastModified?: string;
  size: number;
  type: 'pdf' | 'word' | 'excel' | 'ppt' | 'image' | 'video' | 'audio' | 'sheet';
  img?: string | null;
  dateStarred: string;
}

export default function Starred() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // Media queries for responsive design
  const isXl = useMediaQuery('(min-width: 1280px)');
  const isLg = useMediaQuery('(min-width: 1024px)');
  const isMd = useMediaQuery('(min-width: 768px)');
  const isSm = useMediaQuery('(min-width: 640px)');

  // Sample folder data for demonstration
  const folders: FolderItem[] = [
    {
      id: 1,
      name: 'Important Documents',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '12 May 2025',
      color: '#5A9CFF',
      size: 20,
      dateStarred: '15 May 2025'
    },
    {
      id: 2,
      name: 'Current Projects',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '10 May 2025',
      color: '#F368B0',
      size: 30.5,
      dateStarred: '11 May 2025'
    },
    {
      id: 3,
      name: 'Favorite Music',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '5 May 2025',
      color: '#EB9E22',
      size: 30.5,
      dateStarred: '7 May 2025'
    },
    {
      id: 4,
      name: 'Work References',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '2 May 2025',
      color: '#6A66B5',
      size: 45.2,
      dateStarred: '3 May 2025'
    }
  ];

  // Sample file data for demonstration
  const fileItems: FileCardItem[] = [
    {
      id: 101,
      name: 'Tracking.XLSX',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '6/9/2022, 10:44 am',
      size: 30.5,
      type: 'excel',
      dateStarred: '15 May 2025'
    },
    {
      id: 102,
      name: 'Annual Report.pdf',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '5/5/2022, 9:30 am',
      size: 12.7,
      type: 'pdf',
      dateStarred: '14 May 2025'
    },
    {
      id: 103,
      name: 'Client Presentation.ppt',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '4/20/2022, 2:15 pm',
      size: 8.9,
      type: 'ppt',
      dateStarred: '12 May 2025'
    },
    {
      id: 104,
      name: 'Project Proposal.docx',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '4/15/2022, 11:20 am',
      size: 2.3,
      type: 'word',
      dateStarred: '10 May 2025'
    },
    {
      id: 105,
      name: 'Team Photo.jpg',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '4/10/2022, 3:45 pm',
      size: 5.8,
      type: 'image',
      img: 'photo',
      dateStarred: '8 May 2025'
    },
    {
      id: 106,
      name: 'Product Demo.mp4',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '4/5/2022, 10:00 am',
      size: 45.2,
      type: 'video',
      img: 'video',
      dateStarred: '5 May 2025'
    }
  ];

  // Sample data for table view
  const [files, setFiles] = useState<FileItem[]>([
    {
      id: '1',
      name: 'Figma Design.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Manar',
          last: 'Ahmed'
        },
        initial: 'M'
      },
      location: 'My Drive',
      lastModified: '16 November 2023'
    },
    {
      id: '2',
      name: 'folder name',
      type: 'folder',
      size: '18 MB',
      owner: {
        name: {
          first: 'Manar',
          last: 'Ahmed'
        },
        initial: 'M'
      },
      location: 'My Drive',
      lastModified: '16 November 2023'
    },
    {
      id: '3',
      name: 'Figma Design.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Manar',
          last: 'Ahmed'
        },
        initial: 'M'
      },
      location: 'My Drive',
      lastModified: '16 November 2023'
    },
    {
      id: '4',
      name: 'Figma Design.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Manar',
          last: 'Ahmed'
        },
        initial: 'M'
      },
      location: 'My Drive',
      lastModified: '16 November 2023'
    },
    {
      id: '5',
      name: 'Figma Design.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Manar',
          last: 'Ahmed'
        },
        initial: 'M'
      },
      location: 'My Drive',
      lastModified: '16 November 2023'
    }
  ]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // Implement search functionality here
  };

  const handleSort = (option: string, direction: 'asc' | 'desc') => {
    setSortOption(option);
    setSortDirection(direction);
    console.log(`Sorting by ${option} in ${direction} order`);
    // Implement sorting functionality here
  };

  const handleSelectionChange = (selectedIds: string[]) => {
    setSelectedItems(selectedIds);
    console.log('Selected items:', selectedIds);
  };

  const handleDeleteAll = (ids: string[]) => {
    // Implement delete forever functionality
    console.log('Delete forever items', ids);
  };

  const handleFolderClick = (folder: FolderItem) => {
    console.log('Folder clicked:', folder);
    // Implement folder navigation here
  };

  // Determine grid columns based on screen size
  const getGridCols = () => {
    if (isXl) return 'grid-cols-4';
    if (isLg) return 'grid-cols-3';
    if (isMd) return 'grid-cols-2';
    return 'grid-cols-1';
  };

  return (
    <Container>
      <CardContainer className='space-y-4'>
        <FilesHeader
          title="Starred"
          currentView={viewMode}
          onViewChange={setViewMode}
          Icon={Star}
        />

        <div className="flex lg:flex-row flex-col gap-4">
          <FilesSelects
            selects={[
              {
                placeholder: "People",
                options: [
                  { key: "john", label: "John Smith" },
                  { key: "sarah", label: "Sarah Johnson" },
                  { key: "michael", label: "Michael Brown" },
                  { key: "emma", label: "Emma Davis" },
                  { key: "david", label: "David Wilson" }
                ],
                name: "people"
              },
              {
                placeholder: "Modified",
                options: [
                  { key: "today", label: "Today" },
                  { key: "yesterday", label: "Yesterday" },
                  { key: "last_week", label: "Last Week" },
                  { key: "last_month", label: "Last Month" },
                  { key: "last_year", label: "Last Year" }
                ],
                name: "modified"
              },
              {
                placeholder: "Tags",
                options: [
                  { key: "important", label: "Important" },
                  { key: "work", label: "Work" },
                  { key: "personal", label: "Personal" },
                  { key: "project", label: "Project" },
                  { key: "archived", label: "Archived" }
                ],
                name: "tags"
              },
              {
                placeholder: "Type",
                options: [
                  { key: "pdf", label: "PDF" },
                  { key: "doc", label: "Document" },
                  { key: "image", label: "Image" },
                  { key: "video", label: "Video" },
                  { key: "audio", label: "Audio" },
                  { key: "spreadsheet", label: "Spreadsheet" },
                  { key: "presentation", label: "Presentation" }
                ],
                name: "fileTypes"
              }
            ]}
            onChange={(values: SelectValues) => {
              console.log('Selected values:', values);
            }}
          />
          <FileInputs onSearch={handleSearch} placeholder="Search files and folders" />
        </div>

        <div className="mt-8">
          <FilesAllItemsHeader
            onSortChange={handleSort}
            onMoreOptions={() => console.log('More options clicked')}
          />
        </div>

        {viewMode === 'list' ? (
          <UniTable
            files={files}
            selectedItems={selectedItems}
            onSelectionChange={handleSelectionChange}
            initialSortField="name"
            initialSortDirection="asc"
            handleDeleteAll={handleDeleteAll}
          />
        ) : (
          <div className="mt-6">
            {/* Folders Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Folders</h2>
              <div className={`grid ${getGridCols()} gap-6`}>
                {folders.map(folder => (
                  <FolderCard
                    key={folder.id}
                    item={{
                      id: folder.id.toString(),
                      name: folder.name,
                      type: 'folder',
                      owner: {
                        name: {
                          first: folder.owner.split(' ')[0],
                          last: folder.owner.split(' ')[1] || ''
                        },
                        initial: folder.owner.charAt(0)
                      },
                      location: folder.location,
                      lastModified: folder.lastModified || '',
                      color: folder.color,
                      size: `${folder.size} MB`
                    }}
                    onClick={() => handleFolderClick(folder)}
                  />
                ))}
              </div>
            </div>

            {/* Files Section */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Files</h2>
              <div className={`grid ${getGridCols()} gap-6`}>
                {fileItems.map(file => (
                  <FileCard
                    key={file.id}
                    item={{
                      id: file.id.toString(),
                      name: file.name,
                      type: file.type,
                      owner: {
                        name: {
                          first: file.owner.split(' ')[0],
                          last: file.owner.split(' ')[1] || ''
                        },
                        initial: file.owner.charAt(0)
                      },
                      location: file.location,
                      lastModified: file.lastModified || '',
                      size: `${file.size} MB`,
                      img: file.img
                    }}
                    selectable={false}
                  />
                ))}
              </div>
            </div>

            {/* Additional information about starred items */}
              <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Starred Items</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                Items you've marked as important appear here for quick access. Star items to add them to this list.
              </p>
            </div>
          </div>
        )}
      </CardContainer>
    </Container>
  );
}
