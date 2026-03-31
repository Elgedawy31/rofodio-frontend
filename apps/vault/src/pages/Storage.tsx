import CardContainer from "@rofodio/ui/card-container";
import StorageProgress from '@/partials/dashboard/StorageProgress';
import FilesHeader from '@/partials/files/FilesHeader';
import FilesSelects from '@/partials/files/FilesSelects';
import type { SelectValues, SelectOption } from '@/partials/files/FilesSelects';
import UniTable, { type FileItem } from '@/components/UniTable';
import { HardDrive, Info } from 'lucide-react';
import { useState } from 'react';
import Container from "@rofodio/ui/container";

export default function Storage() {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // Sample storage data for the table
  const storageItems: FileItem[] = [
    {
      id: '1',
      name: 'Figma Design System Tutorial.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'John',
          last: 'Smith'
        },
        initial: 'JS'
      },
      location: 'Documents',
      lastModified: '2 days ago'
    },
    {
      id: '2',
      name: 'Figma Design System Tutorial.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Sarah',
          last: 'Johnson'
        },
        initial: 'SJ'
      },
      location: 'Documents',
      lastModified: '3 days ago'
    },
    {
      id: '3',
      name: 'Figma Design System Tutorial.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Michael',
          last: 'Brown'
        },
        initial: 'MB'
      },
      location: 'Documents',
      lastModified: '5 days ago'
    },
    {
      id: '4',
      name: 'Figma Design System Tutorial.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Emma',
          last: 'Davis'
        },
        initial: 'ED'
      },
      location: 'Documents',
      lastModified: '1 week ago'
    },
    {
      id: '5',
      name: 'Figma Design System Tutorial.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'David',
          last: 'Wilson'
        },
        initial: 'DW'
      },
      location: 'Documents',
      lastModified: '2 weeks ago'
    },
    {
      id: '6',
      name: 'Figma Design System Tutorial.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'John',
          last: 'Smith'
        },
        initial: 'JS'
      },
      location: 'Documents',
      lastModified: '3 weeks ago'
    },
    {
      id: '7',
      name: 'Figma Design System Tutorial.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Sarah',
          last: 'Johnson'
        },
        initial: 'SJ'
      },
      location: 'Documents',
      lastModified: '1 month ago'
    },
    {
      id: '8',
      name: 'Figma Design System Tutorial.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Michael',
          last: 'Brown'
        },
        initial: 'MB'
      },
      location: 'Documents',
      lastModified: '2 months ago'
    },
    {
      id: '9',
      name: 'Figma Design System Tutorial.pdf',
      type: 'pdf',
      size: '18 MB',
      owner: {
        name: {
          first: 'Emma',
          last: 'Davis'
        },
        initial: 'ED'
      },
      location: 'Documents',
      lastModified: '3 months ago'
    }
  ];

  // Handle selection changes in the table
  const handleSelectionChange = (selectedIds: string[]) => {
    setSelectedItems(selectedIds);
  };

  // Handle deletion of selected items
  const handleDeleteAll = (ids: string[]) => {
    console.log('Deleting items:', ids);
    // Here you would implement the actual deletion logic
    // For now, we'll just clear the selection
    setSelectedItems([]);
  };

  // Define select options data
  const source: SelectOption[] = [
    { key: 'john', label: 'John Smith' },
    { key: 'sarah', label: 'Sarah Johnson' },
    { key: 'michael', label: 'Michael Brown' },
    { key: 'emma', label: 'Emma Davis' },
    { key: 'david', label: 'David Wilson' },
  ];

  const modified: SelectOption[] = [
    { key: 'today', label: 'Today' },
    { key: 'yesterday', label: 'Yesterday' },
    { key: 'last_week', label: 'Last Week' },
    { key: 'last_month', label: 'Last Month' },
    { key: 'last_year', label: 'Last Year' },
  ];

  const tags: SelectOption[] = [
    { key: 'important', label: 'Important' },
    { key: 'work', label: 'Work' },
    { key: 'personal', label: 'Personal' },
    { key: 'project', label: 'Project' },
    { key: 'archived', label: 'Archived' },
  ];

  // Create selects configuration manually
  const selectsConfig = [
    { placeholder: 'Tags', options: tags, name: 'tags' },
    { placeholder: 'Modified', options: modified, name: 'modified' },
    { placeholder: 'Source', options: source, name: 'source' },
  ];

  // Handle all select changes in one function
  const handleSelectChange = (values: SelectValues) => {
    console.log('Selected values:', values);
    // You can access individual values like:
    if (values.tags) console.log('Selected tag:', values.tags);
    if (values.modified) console.log('Selected modified period:', values.modified);
    if (values.source) console.log('Selected person:', values.source);
  };

  return (
    <Container >
      <CardContainer className="space-y-8 overflow-auto">
        <FilesHeader title="Storage" onViewChange={() => { }} Icon={HardDrive} />
        <div className="flex justify-between items-center gap-4">
          <FilesSelects selects={selectsConfig} onChange={handleSelectChange} />
          <div className="flex items-center gap-3">
            <h5 className='text-primary font-[500] text-lg cursor-pointer'>SYNC</h5>

            <Info className="w-5 h-5 text-primary" />
          </div>
        </div>

        <StorageProgress max="8.43GB" used="15 GB" progressValue={56.2} />

        <div className="mt-6">
          <UniTable
            files={storageItems}
            selectedItems={selectedItems}
            onSelectionChange={handleSelectionChange}
            initialSortField="name"
            initialSortDirection="asc"
            handleDeleteAll={handleDeleteAll}
            columns={['name', 'size']}
          />
        </div>
      </CardContainer>
    </Container>
  );
}
