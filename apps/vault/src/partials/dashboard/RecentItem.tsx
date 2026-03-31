import UniCard from "@rofodio/ui/uni-card";
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from '@heroui/react';
import { EllipsisVertical } from 'lucide-react';
import React from 'react';

import doc from '@/assets/doc.svg';
import pdf from '@/assets/pdf.svg';
import img from '@/assets/img.svg';
import video from '@/assets/video.svg';
import audio from '@/assets/audio.svg';

interface RecentItem {
  id: number;
  type: string;
  size: number;
}
interface RecentItemProps {
  item: RecentItem;
}

const mapItem = (item: RecentItem) => {
  switch (item.type.toLowerCase()) {
    case 'doc':
      return {
        id: item.id,
        size: item.size,
        mainBg: '#E1E1FE',
        secondBg: '#CCC9FF',
        img: doc,
        type: item.type,
      };
    case 'pdf':
      return {
        id: item.id,
        size: item.size,
        mainBg: '#FFF2DF',
        secondBg: '#FFE1B1',
        img: pdf,
        type: item.type,
      };
    case 'image':
      return {
        id: item.id,
        size: item.size,
        mainBg: '#FDE5F2',
        secondBg: '#FEC7E5',
        img,
        type: item.type,
      };
    case 'video':
      return {
        id: item.id,
        size: item.size,
        mainBg: '#EAE0FF',
        secondBg: '#DDCBFD',
        img: video,
        type: item.type,
      };
    case 'audio':
      return {
        id: item.id,
        size: item.size,
        mainBg: '#E9F2FF',
        secondBg: '#D2E4FF',
        img: audio,
        type: item.type,
      };
  }
};
const RecentItem = ({ item }: RecentItemProps) => {
  const mappedItem = mapItem(item);
  return (
    <UniCard className="!p-0">
      <Card
        classNames={{
          base: 'bg-transparent shadow-none',
          header: 'p-0',
          footer: 'p-4 pt-3',
        }}
      >
        <CardHeader>
          <div
            className={`relative w-full h-[114px] flex justify-center items-center rounded-3xl`}
            style={{ background: mappedItem?.mainBg }}
          >
            <div
              className={`flex justify-center items-center rounded-full w-16 h-16`}
              style={{ background: mappedItem?.secondBg }}
            >
              <img src={mappedItem?.img} alt="pdf" />
            </div>
            <div className="absolute top-[10px] right-[10px]">
              <Dropdown
                placement="bottom-end"
                classNames={{
                  base: ' rounded-1', // change arrow background
                  content: 'bg-[#F6F8FC] dark:bg-gray-800 p-0 min-w-10 w-[120px] text-center',
                }}
              >
                <DropdownTrigger>
                  {/* <Button variant="bordered">Open Menu</Button> */}
                  <EllipsisVertical className="cursor-pointer" />
                </DropdownTrigger>
                <DropdownMenu aria-label="Static Actions">
                  <DropdownItem
                    key="new"
                    classNames={
                      {
                        // base: "w-4",
                      }
                    }
                  // onPress={() =>
                  //   navigate(`/productivity/dashboard/projects/edit/${id}`)
                  // }
                  // onPress={onOpenEdit}
                  >
                    Edit
                  </DropdownItem>
                  <DropdownItem
                    key="delete"
                    className="text-danger"
                    color="danger"
                  // onPress={onOpenDelete}
                  >
                    Delete
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
          </div>
        </CardHeader>
        <CardFooter>
          <div className="w-full flex justify-between gap-2">
            <h3 className="text-mainText font-semibold text-sm">
              {mappedItem?.type.toUpperCase()}
            </h3>
            <p className="text-secondaryText font-medium text-sm">{mappedItem?.size}</p>
          </div>
        </CardFooter>
      </Card>
    </UniCard>
  );
};

export default RecentItem;
