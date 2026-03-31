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
import bgImg from '@/assets/bg-img.svg';
import excelImg from '@/assets/excel-img.svg';
import backImg from '@/assets/back-img.jpg';

const SuggestedItem = () => {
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
          <div className={`relative w-full h-[114px]`}>
            <div className="ml-2 my-3 flex justify-between items-center">
              <img src={excelImg} />
              <div className="">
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
            <div className={`flex justify-center items-center rounded-full w-16 h-16`}>
              {/* <img src={mappedItem?.img} alt="pdf" /> */}
            </div>
          </div>
        </CardHeader>
        <CardFooter>
          <div className="w-full h-14 flex items-center justify-center">
            <p className="text-mainText dark:text-[#e5e7eb] font-medium">30.5 Mb</p>
          </div>
        </CardFooter>
      </Card>
    </UniCard>
  );
};

export default SuggestedItem;
