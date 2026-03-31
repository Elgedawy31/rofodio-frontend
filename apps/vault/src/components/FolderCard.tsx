import UniCard from "@rofodio/ui/uni-card";
import { hexToRGB } from '@/utils/General';
import {
  Card,
  CardFooter,
  CardHeader,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from '@heroui/react';
import { ChevronRight, EllipsisVertical } from 'lucide-react';
import FolderIcon from './FolderIcon';
import { useRef, useState } from 'react';
import type { FileItem } from './UniTable';
import CommonCardModals from './CommonCardModals';

interface FolderCardProps {
  item: FileItem;
  onClick?: (item: FileItem) => void;
}

const FolderCard = ({ item, onClick }: FolderCardProps) => {
  const organizeRef = useRef<HTMLDivElement>(null);

  const [modalStates, setModalStates] = useState({
    share: false,
    rename: false,
    addTags: false,
    move: false,
    security: false,
    delete: false,
  });

  const handleModalOpen = (modalType: keyof typeof modalStates) => {
    setModalStates(prev => ({ ...prev, [modalType]: true }));
  };

  const handleModalClose = (modalType: keyof typeof modalStates) => {
    setModalStates(prev => ({ ...prev, [modalType]: false }));
  };

  const handleModalSave = (modalType: string, data: any) => {
    console.log(`${modalType} saved with data:`, data);
    // Handle the saved data here - you can add your business logic
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger if clicking on dropdown or its children
    const target = e.target as HTMLElement;
    if (target.closest('[data-slot="trigger"]') || target.closest('.lucide-ellipsis-vertical')) {
      return;
    }
    onClick?.(item);
  };

  return (
    <UniCard className="!p-0">
      <Card
        classNames={{
          base: `w-full rounded-3xl bg-transparent shadow-none z-10 ${onClick ? 'cursor-pointer' : ''} h-fit`,
          header: 'p-0',
          footer: 'p-0',
        }}
        onClick={handleCardClick}
        isPressable={!!onClick}
      >
        <CardHeader>
          <div
            className={`relative w-full h-[114px] flex justify-center items-center rounded-3xl`}
          // style={{ background: mappedItem?.mainBg }}
          >
            <div
              className={`flex justify-center items-center rounded-full w-16 h-16`}
              style={{ background: `rgba(${hexToRGB(item?.color || '')}, 0.5)` }}
            >
              <FolderIcon color={item?.color} />
            </div>
            <div className="absolute top-[10px] right-[10px]">
              <Dropdown
                placement="bottom-end"
                classNames={{
                  base: 'rounded-1', // change arrow background
                  content: 'bg-[#F6F8FC] dark:bg-gray-800 px-4 min-w-10 w-[244px]',
                }}
              >
                <DropdownTrigger className="outline-none">
                  <EllipsisVertical className="cursor-pointer" onClick={e => e.stopPropagation()} />
                </DropdownTrigger>
                <DropdownMenu
                  selectionMode="none"
                  aria-label="Static Actions"
                  itemClasses={{
                    base: [
                      'rounded-md',
                      // 'text-default-500',
                      'transition-opacity',
                      // 'data-[hover=true]:text-foreground',
                      'data-[hover=true]:bg-[#EBF3FF]',
                      'dark:data-[hover=true]:bg-default-50',
                      // 'data-[selectable=true]:focus:bg-default-50',
                      // 'data-[pressed=true]:opacity-70',
                    ],
                  }}
                >
                  <DropdownItem key="download" showDivider>
                    Download
                  </DropdownItem>
                  <DropdownItem key="select" showDivider>
                    Select
                  </DropdownItem>
                  <DropdownItem key="rename" onPress={() => handleModalOpen('rename')}>Rename</DropdownItem>
                  <DropdownItem key="Make a Copy" showDivider>
                    Make a Copy
                  </DropdownItem>
                  <DropdownItem key="share" onPress={() => handleModalOpen('share')}>Share</DropdownItem>
                  <DropdownItem key="organize" onPress={() => organizeRef.current?.click()}>
                    <div className="flex items-center justify-between">
                      <span>Organize</span> <ChevronRight size={24} />
                    </div>
                  </DropdownItem>
                  <DropdownItem key="details&Activity">Details & Activity</DropdownItem>
                  <DropdownItem key="securityLimitaion" showDivider onPress={() => handleModalOpen('security')}>
                    Security Limitaion
                  </DropdownItem>
                  <DropdownItem key="Move it to Bin" onPress={() => handleModalOpen('delete')}>Move it to Bin</DropdownItem>
                </DropdownMenu>
              </Dropdown>
              {/* nested dropdown  */}
              <Dropdown
                placement="bottom-end"
                classNames={{
                  base: 'rounded-1', // change arrow background
                  content: 'bg-[#F6F8FC] dark:bg-gray-800 px-4 min-w-10 w-[244px]',
                }}
              >
                <DropdownTrigger>
                  {/* <Button variant="bordered">Open Menu</Button> */}
                  <div ref={organizeRef}></div>
                </DropdownTrigger>
                <DropdownMenu
                  // disabledKeys={['folderColor']}
                  aria-label="Static Actions"
                  itemClasses={{
                    base: [
                      'rounded-md',
                      // 'text-default-500',
                      'transition-opacity',
                      // 'data-[hover=true]:text-foreground',
                      'data-[hover=true]:bg-[#EBF3FF]',
                      'data-[hover=true]:last:bg-transparent',
                      'dark:data-[hover=true]:bg-default-50',
                      // 'data-[selectable=true]:last:opacity-500',
                      // 'data-[pressed=true]:opacity-70',
                      // 'data-[focus-visible=true]:ring-default-500',
                      'data-[focus-visible=true]:ring-none',
                      'data-[focus-visible=true]:outline-0',
                      'opacity-100',
                    ],
                  }}
                >
                  <DropdownItem key="addTags" showDivider onPress={() => handleModalOpen('addTags')}>
                    Add Tags
                  </DropdownItem>
                  <DropdownItem key="move" showDivider onPress={() => handleModalOpen('move')}>
                    Move
                  </DropdownItem>
                  <DropdownItem key="moveItToStarred" showDivider>
                    Move it to Starred
                  </DropdownItem>
                  <DropdownItem key="folderColor" className="cursor-default" isReadOnly>
                    <div className="space-y-3">
                      <span>Folder Color</span>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-5 h-5 rounded-full bg-[#101010] cursor-pointer"
                          onClick={e => {
                            e.stopPropagation();
                            organizeRef.current?.click();
                          }}
                        ></div>
                        <div
                          className="w-5 h-5 rounded-full bg-[#5A9CFF] cursor-pointer"
                          onClick={e => {
                            e.stopPropagation();
                            organizeRef.current?.click();
                          }}
                        ></div>
                        <div
                          className="w-5 h-5 rounded-full bg-[#6A66B5] cursor-pointer"
                          onClick={e => {
                            e.stopPropagation();
                            organizeRef.current?.click();
                          }}
                        ></div>
                        <div
                          className="w-5 h-5 rounded-full bg-[#AA79FF] cursor-pointer"
                          onClick={e => {
                            e.stopPropagation();
                            organizeRef.current?.click();
                          }}
                        ></div>
                        <div
                          className="w-5 h-5 rounded-full bg-[#F368B0] cursor-pointer"
                          onClick={e => {
                            e.stopPropagation();
                            organizeRef.current?.click();
                          }}
                        ></div>
                        <div
                          className="w-5 h-5 rounded-full bg-[#EB9E22] cursor-pointer"
                          onClick={e => {
                            e.stopPropagation();
                            organizeRef.current?.click();
                          }}
                        ></div>
                      </div>
                    </div>
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
          </div>
        </CardHeader>
        <CardFooter>
          <div className="bg-[#F4F8FF] dark:bg-[#37415180] w-full p-4 pt-3 rounded-b-3xl flex justify-between gap-2">
            <h3 className="text-mainText dark:text-[#e5e7eb] capitalize truncate">{item?.name}</h3>
            <p className="text-secondaryText dark:text-[#e5e5ea]">{item?.size}</p>
          </div>
        </CardFooter>
      </Card>
      <CommonCardModals item={item} modalStates={modalStates} onModalSave={handleModalSave} onModalClose={handleModalClose} />
    </UniCard>
  );
};

export default FolderCard;
