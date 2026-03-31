import UniCard from "@rofodio/ui/uni-card";
import { hexToRGB } from '@/utils/General';
import {
  Avatar,
  AvatarGroup,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from '@heroui/react';
import { EllipsisVertical, Plus } from 'lucide-react';
import FolderIcon from './FolderIcon';

interface Item {
  id: number;
  name: string;
  owner: string;
  location: string;
  lastModified?: string;
  color: string;
  size: number;
  filesNum: number;
}
interface TeamCardProps {
  item: Item;
}

const TeamCard = ({ item }: TeamCardProps) => {
  return (
    <UniCard className="!p-0">
      <Card
        classNames={{
          base: 'bg-transparent shadow-none',
          header: 'p-0',
          footer: 'p-0',
        }}
      >
        <CardHeader>
          <div className={`relative w-full flex justify-center items-center rounded-3xl py-7`}>
            <div className="w-[200px] flex justify-center items-center gap-10">
              <AvatarGroup isBordered max={4} size="sm">
                <Avatar src="https://i.pravatar.cc/150?u=a042581f4e29026024d" />
                <Avatar src="https://i.pravatar.cc/150?u=a04258a2462d826712d" />
                <Avatar src="https://i.pravatar.cc/150?u=a042581f4e29026704d" />
                <Avatar src="https://i.pravatar.cc/150?u=a04258114e29026302d" />
                <Avatar src="https://i.pravatar.cc/150?u=a04258114e29026702d" />
                <Avatar src="https://i.pravatar.cc/150?u=a04258114e29026708c" />
              </AvatarGroup>
              <div className="w-8 h-8 flex items-center justify-center rounded-full border-2 border-dashed border-primary cursor-pointer">
                <Plus className="text-primary w-4 h-4" />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardFooter>
          <div className="bg-[#F4F8FF] dark:bg-[#37415180] w-full p-4 pt-3 rounded-b-3xl gap-2 space-y-3">
            <div className="flex items-center gap-2">
              <FolderIcon color={item?.color} width={21} />
              <h2 className="text-mainText dark:text-[#e5e7eb] font-semibold capitalize truncate">{item?.name}</h2>
            </div>
            <div className="flex justify-between">
              <h3 className="text-mainText dark:text-[#e5e7eb]">{item?.filesNum} file</h3>
              <p className="text-mainText dark:text-[#e5e7eb]">{item?.size} MB</p>
            </div>
          </div>
        </CardFooter>
      </Card>
    </UniCard>
  );
};

export default TeamCard;
