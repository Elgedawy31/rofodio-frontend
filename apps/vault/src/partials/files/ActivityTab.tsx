import { Avatar } from '@heroui/react';
import FileTree from '../../components/modals/FileTree';

const fileTreeData: any[] = [
  {
    name: 'Figma Design Folder',
    type: 'folder',
    children: [
      {
        name: 'Assets',
        type: 'folder',
        children: [
          {
            name: 'Logo',
            type: 'file',
            extension: 'svg',
          },
        ],
      },
      {
        name: 'Components',
        type: 'folder',
        children: [
          {
            name: 'Button',
            type: 'file',
            extension: 'tsx',
          },
        ],
      },
    ],
  },
];

const ActivityTab: React.FC = () => {
  return (
    <div>
      <div className="mt-4 flex items-start flex-col gap-4 justify-center">
        <div>
          <div className="flex items-center gap-2 ">
            <h1 className='text-base font-semibold pb-6'>Last Month</h1>
          </div>
          <div className="flex gap-5 flex-col">
            <div className="flex gap-5 flex-row">
              <Avatar
                isBordered
                radius="full"
                size="md"
                src="https://i.pravatar.cc/150?u=a04258a2462d826712d"
              />
              <div className="flex flex-col gap-2 items-start justify-center">
                <h4 className="text-small font-semibold leading-none text-black dark:text-gray-300">You moved an item to</h4>
                <h5 className="text-small tracking-tight text-black dark:text-gray-300">12:13  5 Mar</h5>
              </div>
            </div>
            <div>
              <div className="">
                <FileTree data={fileTreeData} />
              </div>
            </div>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2 ">
            <h1 className='text-base font-semibold pb-6'>Last Month</h1>
          </div>      
          <div className="flex gap-5 flex-col">
            <div className="flex gap-5 flex-row">
              <Avatar
                isBordered
                radius="full"
                size="md"
                src="https://i.pravatar.cc/150?u=a04258a2462d826712d"
              />
              <div className="flex flex-col gap-2 items-start justify-center">
                <h4 className="text-small font-semibold leading-none text-black dark:text-gray-300">You moved an item to</h4>
                <h5 className="text-small tracking-tight text-black dark:text-gray-300">12:13  5 Mar</h5>
              </div>
            </div>
            <div>
              <div className="">
                <FileTree data={fileTreeData} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ActivityTab;