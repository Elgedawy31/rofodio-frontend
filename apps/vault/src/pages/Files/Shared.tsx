import { useState } from 'react';
import FilesHeader from '../../partials/files/FilesHeader';
import FilesSelects from '@/partials/files/FilesSelects';
import type { SelectValues, SelectOption } from '@/partials/files/FilesSelects';
import FileInputs from '@/partials/files/FileInputs';
import FilesAllItemsHeader from '@/partials/files/FilesAllItemsHeader';
import UniTable from '@/components/UniTable';
import type { FileItem } from '@/components/UniTable';
import { UserRoundPlus } from 'lucide-react';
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
  lastModified: string;
  color: string;
  size: number;
  sharedBy: string;
  sharedDate: string;
  permission: 'view' | 'edit' | 'comment';
}

// Define file item interface for FileCard
interface FileCardItem {
  id: number;
  name: string;
  owner: string;
  location: string;
  lastModified: string;
  size: number;
  type: 'pdf' | 'word' | 'excel' | 'ppt' | 'image' | 'video' | 'audio' | 'sheet';
  img?: string | null;
  sharedBy: string;
  sharedDate: string;
  permission: 'view' | 'edit' | 'comment';
}

export default function Shared() {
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
      name: 'Team Projects',
      owner: 'Ahmed Hassan',
      location: 'Shared',
      lastModified: '12 May 2025',
      color: '#5A9CFF',
      size: 20,
      sharedBy: 'Ahmed Hassan',
      sharedDate: '10 May 2025',
      permission: 'edit'
    },
    {
      id: 2,
      name: 'Marketing Assets',
      owner: 'Sara Mohamed',
      location: 'Shared',
      lastModified: '10 May 2025',
      color: '#F368B0',
      size: 30.5,
      sharedBy: 'Sara Mohamed',
      sharedDate: '8 May 2025',
      permission: 'view'
    },
    {
      id: 3,
      name: 'Client Resources',
      owner: 'Omar Ali',
      location: 'Shared',
      lastModified: '5 May 2025',
      color: '#EB9E22',
      size: 30.5,
      sharedBy: 'Omar Ali',
      sharedDate: '3 May 2025',
      permission: 'comment'
    },
    {
      id: 4,
      name: 'Design Templates',
      owner: 'Nour Ibrahim',
      location: 'Shared',
      lastModified: '2 May 2025',
      color: '#6A66B5',
      size: 45.2,
      sharedBy: 'Nour Ibrahim',
      sharedDate: '1 May 2025',
      permission: 'edit'
    }
  ];

  // Sample file data for demonstration
  const fileItems: FileCardItem[] = [
    {
      id: 101,
      name: 'Q2 Financial Report.xlsx',
      owner: 'Ahmed Hassan',
      location: 'Shared',
      lastModified: '16 May 2025, 10:44 am',
      size: 30.5,
      type: 'excel',
      sharedBy: 'Ahmed Hassan',
      sharedDate: '15 May 2025',
      permission: 'view'
    },
    {
      id: 102,
      name: 'Product Roadmap.pdf',
      owner: 'Sara Mohamed',
      location: 'Shared',
      lastModified: '15 May 2025, 9:30 am',
      size: 12.7,
      type: 'pdf',
      sharedBy: 'Sara Mohamed',
      sharedDate: '14 May 2025',
      permission: 'comment'
    },
    {
      id: 103,
      name: 'Investor Pitch.ppt',
      owner: 'Omar Ali',
      location: 'Shared',
      lastModified: '14 May 2025, 2:15 pm',
      size: 8.9,
      type: 'ppt',
      sharedBy: 'Omar Ali',
      sharedDate: '12 May 2025',
      permission: 'view'
    },
    {
      id: 104,
      name: 'Partnership Agreement.docx',
      owner: 'Nour Ibrahim',
      location: 'Shared',
      lastModified: '13 May 2025, 11:20 am',
      size: 2.3,
      type: 'word',
      sharedBy: 'Nour Ibrahim',
      sharedDate: '10 May 2025',
      permission: 'edit'
    },
    {
      id: 105,
      name: 'Brand Guidelines.jpg',
      owner: 'Youssef Mahmoud',
      location: 'Shared',
      lastModified: '12 May 2025, 3:45 pm',
      size: 5.8,
      type: 'image',
      img: 'photo',
      sharedBy: 'Youssef Mahmoud',
      sharedDate: '8 May 2025',
      permission: 'view'
    },
    {
      id: 106,
      name: 'Company Overview.mp4',
      owner: 'Laila Kamal',
      location: 'Shared',
      lastModified: '11 May 2025, 10:00 am',
      size: 45.2,
      type: 'video',
      img: 'video',
      sharedBy: 'Laila Kamal',
      sharedDate: '5 May 2025',
      permission: 'view'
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

  // Group items by permission
  const groupedItems = {
    edit: {
      folders: folders.filter(folder => folder.permission === 'edit'),
      files: fileItems.filter(file => file.permission === 'edit')
    },
    comment: {
      folders: folders.filter(folder => folder.permission === 'comment'),
      files: fileItems.filter(file => file.permission === 'comment')
    },
    view: {
      folders: folders.filter(folder => folder.permission === 'view'),
      files: fileItems.filter(file => file.permission === 'view')
    }
  };

  return (
    <Container>
      <CardContainer className='space-y-4'>
        <FilesHeader
          title="Shared with me"
          currentView={viewMode}
          onViewChange={setViewMode}
          Icon={UserRoundPlus}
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
            {/* Items with Edit Permission */}
            {(groupedItems.edit.folders.length > 0 || groupedItems.edit.files.length > 0) && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">Can Edit</h2>

                {/* Folders with Edit Permission */}
                {groupedItems.edit.folders.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium mb-3">Folders</h3>
                    <div className={`grid ${getGridCols()} gap-6`}>
                      {groupedItems.edit.folders.map(folder => (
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
                            lastModified: folder.lastModified,
                            color: folder.color,
                            size: `${folder.size} MB`
                          }}
                          onClick={() => handleFolderClick(folder)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Files with Edit Permission */}
                {groupedItems.edit.files.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium mb-3">Files</h3>
                    <div className={`grid ${getGridCols()} gap-6`}>
                      {groupedItems.edit.files.map(file => (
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
                            lastModified: file.lastModified,
                            size: `${file.size} MB`,
                            img: file.img
                          }}
                          selectable={false}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Items with Comment Permission */}
            {(groupedItems.comment.folders.length > 0 || groupedItems.comment.files.length > 0) && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">Can Comment</h2>

                {/* Folders with Comment Permission */}
                {groupedItems.comment.folders.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium mb-3">Folders</h3>
                    <div className={`grid ${getGridCols()} gap-6`}>
                      {groupedItems.comment.folders.map(folder => (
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
                            lastModified: folder.lastModified,
                            color: folder.color,
                            size: `${folder.size} MB`
                          }}
                          onClick={() => handleFolderClick(folder)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Files with Comment Permission */}
                {groupedItems.comment.files.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium mb-3">Files</h3>
                    <div className={`grid ${getGridCols()} gap-6`}>
                      {groupedItems.comment.files.map(file => (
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
                            lastModified: file.lastModified,
                            size: `${file.size} MB`,
                            img: file.img
                          }}
                          selectable={false}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Items with View Permission */}
            {(groupedItems.view.folders.length > 0 || groupedItems.view.files.length > 0) && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Can View</h2>

                {/* Folders with View Permission */}
                {groupedItems.view.folders.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium mb-3">Folders</h3>
                    <div className={`grid ${getGridCols()} gap-6`}>
                      {groupedItems.view.folders.map(folder => (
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
                            lastModified: folder.lastModified,
                            color: folder.color,
                            size: `${folder.size} MB`
                          }}
                          onClick={() => handleFolderClick(folder)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Files with View Permission */}
                {groupedItems.view.files.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium mb-3">Files</h3>
                    <div className={`grid ${getGridCols()} gap-6`}>
                      {groupedItems.view.files.map(file => (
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
                            lastModified: file.lastModified,
                            size: `${file.size} MB`,
                            img: file.img
                          }}
                          selectable={false}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Additional information about shared items */}
            <div className=".. dark:bg-gray-700 rounded-lg">
              <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Shared Items</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                Files and folders that others have shared with you appear here. Items are organized by the level of access you have been granted.
              </p>
            </div>
          </div>
        )}
      </CardContainer>
    </Container>
  );
}
