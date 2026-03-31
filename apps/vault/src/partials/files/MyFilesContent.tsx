import CardContainer from "@rofodio/ui/card-container";
import FilesHeader from "./FilesHeader";
import { FileText } from "lucide-react";
import FilesSelects from "./FilesSelects";
import type { SelectValues, SelectOption } from "./FilesSelects";
import FileInputs from "./FileInputs";
import FilesAllItemsHeader from "./FilesAllItemsHeader";
import UniTable, { type FileItem } from "@/components/UniTable";
import FolderCard from "@/components/FolderCard";
import FileCard from "@/components/FileCard";
import { useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

// Define folder item interface
interface FolderItem {
  id: number;
  name: string;
  owner: string;
  location: string;
  lastModified?: string;
  color: string;
  size: number;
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
}

function MyFilesContainer() {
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
      name: 'Documents',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '12 May 2025',
      color: '#5A9CFF',
      size: 20
    },
    {
      id: 2,
      name: 'Projects',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '10 May 2025',
      color: '#F368B0',
      size: 30.5
    },
    {
      id: 3,
      name: 'Audios',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '5 May 2025',
      color: '#EB9E22',
      size: 30.5
    },
    {
      id: 4,
      name: 'Photos',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '2 May 2025',
      color: '#6A66B5',
      size: 45.2
    },
    {
      id: 5,
      name: 'Videos',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '1 May 2025',
      color: '#3EC972',
      size: 120.8
    },
    {
      id: 6,
      name: 'Archives',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '28 April 2025',
      color: '#AA79FF',
      size: 15.3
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
      type: 'excel'
    },
    {
      id: 102,
      name: 'Project Report.pdf',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '5/5/2022, 9:30 am',
      size: 12.7,
      type: 'pdf'
    },
    {
      id: 103,
      name: 'Presentation.ppt',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '4/20/2022, 2:15 pm',
      size: 8.9,
      type: 'ppt'
    },
    {
      id: 104,
      name: 'Meeting Notes.docx',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '4/15/2022, 11:20 am',
      size: 2.3,
      type: 'word'
    },
    {
      id: 105,
      name: 'Product Photo.jpg',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '4/10/2022, 3:45 pm',
      size: 5.8,
      type: 'image',
      img: 'photo'
    },
    {
      id: 106,
      name: 'Company Intro.mp4',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '4/5/2022, 10:00 am',
      size: 45.2,
      type: 'video',
      img: 'video'
    },
    {
      id: 107,
      name: 'Quarterly Budget.xlsx',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '3/28/2022, 9:15 am',
      size: 3.7,
      type: 'excel'
    },
    {
      id: 108,
      name: 'Interview Recording.mp3',
      owner: 'Manar Ahmed',
      location: 'My Drive',
      lastModified: '3/22/2022, 4:30 pm',
      size: 18.5,
      type: 'audio'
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
    <CardContainer className='space-y-4 max-h-[100vh] overflow-auto'>
      <FilesHeader
        title="My Files"
        currentView={viewMode}
        onViewChange={setViewMode}
        Icon={FileText}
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
        </div>
      )}
    </CardContainer>
  );
}

export default MyFilesContainer;
