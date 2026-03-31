import UniCard from "@rofodio/ui/uni-card";
import {
  Card,
  CardFooter,
  CardHeader,
  Checkbox,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from '@heroui/react';
import { Check, ChevronRight, EllipsisVertical } from 'lucide-react';
import backImg from '@/assets/back-img.jpg';
import { useRef, useState } from 'react';
import type { FileItem } from './UniTable';
import { mapFileImg } from '@/utils/General';
import CommonCardModals from "./CommonCardModals";

interface FileCardProps {
  item: FileItem;
  selectMode?: boolean;
  selectable?: boolean;
  selectedFiles?: string[];
  handleSelect?: (item: FileItem, isSelected: boolean) => void;
}

const FileCard = ({
  item,
  selectMode = false,
  selectable = false,
  selectedFiles,
  handleSelect,
}: FileCardProps) => {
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

  return (
    <UniCard className="!p-0 h-fit">
      <Card
        classNames={{
          base: 'bg-transparent shadow-none',
          header: 'p-0',
          footer: 'p-0',
        }}
      >
        <CardHeader>
          <div className={`relative w-full overflow-hidden rounded-t-3xl ${selectable && 'group'}`}>
            {/* background with overlay  */}
            {item?.img && (
              <div className="absolute inset-0">
                <img src={backImg} alt="file" className="w-full h-full rounded-t-3xl" />
                <div className="absolute inset-0 bg-black/50"></div>
              </div>
            )}
            {/* hover box  */}
            <div
              className={`absolute inset-0 backdrop-blur opacity-0 group-hover:opacity-100 ${selectMode && 'opacity-100'} z-10 transition-all duration-300 rounded-t-3xl`}
            ></div>
            {/* dropdown  */}
            <div className="relative z-10 ml-2 my-3 flex justify-between items-center">
              <Checkbox
                icon={<Check />}
                classNames={{
                  base: ['data-[selected]:bg-transparent'],
                  label: 'hidden',
                  icon: ['bg-red'],
                }}
                className={`hidden group-hover:block ${selectMode && 'block'} w-24`}
                size="lg"
                onValueChange={isSelected => handleSelect?.(item, isSelected ? true : false)}
                isSelected={selectedFiles?.includes(String(item.id)) ? true : false}
              />
              <img
                src={mapFileImg(item?.type)}
                className={`h-9 group-hover:opacity-0 ${selectMode && 'opacity-0'}`}
              />
              <div className="absolute top-[10px] right-[10px]">
                <Dropdown
                  placement="bottom-end"
                  classNames={{
                    base: 'rounded-1', // change arrow background
                    content: 'bg-[#F6F8FC] dark:bg-gray-800 px-4 min-w-10 w-[244px]',
                  }}
                >
                  <DropdownTrigger className="outline-none">
                    <EllipsisVertical
                      className={`cursor-pointer ${item?.img && 'text-[#FAFAFA]'}`}
                    />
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
                    <DropdownItem key="rename">Rename</DropdownItem>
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
                    aria-label="Static Actions"
                    itemClasses={{
                      base: [
                        'rounded-md',
                        // 'text-default-500',
                        'transition-opacity',
                        // 'data-[hover=true]:text-foreground',
                        'data-[hover=true]:bg-[#EBF3FF]',
                        'dark:data-[hover=true]:bg-default-50',
                        // 'data-[selectable=true]:last:opacity-500',
                        // 'data-[pressed=true]:opacity-70',
                        // 'data-[focus-visible=true]:ring-default-500',
                        'data-[focus-visible=true]:ring-none',
                        'data-[focus-visible=true]:outline-0',
                      ],
                    }}
                  >
                    <DropdownItem key="addTags" showDivider onPress={() => handleModalOpen('addTags')}>
                      Add Tags
                    </DropdownItem>
                    <DropdownItem key="move" showDivider onPress={() => handleModalOpen('move')}>
                      Move
                    </DropdownItem>
                    <DropdownItem key="moveItToStarred">Move it to Starred</DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>
            </div>
            <div className="relative z-5 mx-4 mt-14 mb-8">
              <h3
                className={`${item?.img ? 'text-[#FAFAFA]' : 'text-mainText dark:text-[#e5e7eb]'} capitalize truncate`}
              >
                {item.name}
              </h3>
              <p className={`${item?.img ? 'text-[#FAFAFA]' : 'text-secondaryText dark:text-[#e5e5ea]'} truncate`}>
                {item.lastModified}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardFooter>
          <div className="bg-[#F4F8FF] dark:bg-[#37415180] w-full py-4  rounded-b-3xl flex items-center justify-center">
            <p className="text-mainText dark:text-[#e5e7eb]  font-medium">{item.size}</p>
          </div>
        </CardFooter>
      </Card>
      <CommonCardModals item={item} modalStates={modalStates} onModalSave={handleModalSave} onModalClose={handleModalClose} />
    </UniCard>
  );
};

export default FileCard;
