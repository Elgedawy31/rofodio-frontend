import {
  Card,
  CardBody,
  CardHeader,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/react";
import { ListFilter } from "lucide-react";
import UniCard from "@rofodio/ui/uni-card";
import { H2, Label, P1 } from "@rofodio/ui/typography";
import { Icon } from "./IconMap";
import { useMemo, useState } from "react";
import UniComingSoon from "@rofodio/ui/uni-coming-soon";

const activities = [
  { type: "Phone Call", title: "+1(555)123-4567", date: " 12:30 PM" },
  { type: "Video call", title: "Tech corp solution", date: " 12:30 PM" },
  { type: "Video call", title: "Tech corp solution", date: " 12:30 PM" },
  { type: "Email sent", title: "Project proposal", date: " 12:30 PM" },
  { type: "Video call", title: "Tech corp solution", date: " 12:30 PM" },
  { type: "Video call", title: "Tech corp solution", date: " 12:30 PM" },
  { type: "Video call", title: "Tech corp solution", date: " 12:30 PM" },
  { type: "Video call", title: "Tech corp solution", date: " 12:30 PM" },
  { type: "Video call", title: "Tech corp solution", date: " 12:30 PM" },
  { type: "Video call", title: "Tech corp solution", date: " 12:30 PM" },
];
const activityTypes = ["all", "phone", "video", "email"];

const CActivityCard = () => {
  // const [filterValue, setFilterValue] = useState("all");
  const [selectedKeys, setSelectedKeys] = useState(new Set(["all"]));

  const selectedValue = useMemo(
    () => Array.from(selectedKeys).join(", ").replace(/_/g, ""),
    [selectedKeys]
  );

  const filteredActivities = activities.filter((activity) => {
    if (selectedValue === "all") return true;
    return activity?.type?.toLowerCase().includes(selectedValue);
  });

  return (
    <UniCard className="relative max-h-[500px] overflow-hidden">
      <UniComingSoon />
      <Card
        classNames={{
          // base: "bg-transparent",
          base: "shadow-none bg-transparent",
          header: "p-0",
          body: "p-0 pt-6 max-h-[438px] overflow-auto",
          footer: "p-0",
        }}
      >
        <CardHeader>
          <div className="w-full flex justify-between items-center">
            <H2 className="text-xl mt-4 mb-2">Contact activity</H2>
            <div className="flex gap-4">
              <Dropdown
                placement="bottom-end"
                classNames={{
                  base: " rounded-1", // change arrow background
                  content:
                    "bg-[#F6F8FC] p-0 min-w-10 w-[120px] text-center dark:bg-[#1E1E1E] dark:text-white",
                }}
              >
                <DropdownTrigger>
                  <div className="flex items-center justify-center w-12 h-12 bg-gray-100 hover:bg-gray-200 cursor-pointer group transition-colors rounded-full">
                    <ListFilter className="w-6 h-6 text-gray-600 group-hover:scale-[1.1] transition-transform " />
                  </div>
                  {/* <Button isIconOnly variant="light" className="text-default-500">
                <MoreVertical className="h-5 w-5" />
              </Button> */}
                </DropdownTrigger>
                <DropdownMenu
                  disallowEmptySelection
                  aria-label="Single selection example"
                  selectedKeys={selectedKeys}
                  selectionMode="single"
                  variant="flat"
                  // @ts-ignore
                  onSelectionChange={setSelectedKeys}
                >
                  {activityTypes.map((activityType) => (
                    <DropdownItem key={activityType}>
                      {activityType?.charAt(0).toUpperCase() +
                        activityType?.slice(1)}
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>

              {/* <div className="flex items-center justify-center w-12 h-12 bg-gray-100 hover:bg-gray-200 cursor-pointer group transition-colors rounded-full">
                <ArrowUpDown className="w-6 h-6 text-gray-600 group-hover:scale-[1.1] transition-transform " />
              </div> */}
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="space-y-6">
            {filteredActivities.map((activity, index) => (
              <div
                className="flex gap-6 items-center"
                key={`${activity?.type}-${activity?.title}-${activity?.date}-${index}`}
              >
                <Icon
                  name={
                    activity?.type?.split(" ")[0].toLocaleLowerCase() as
                    | "phone"
                    | "video"
                    | "email"
                  }
                  color="#808081"
                />
                <div className="flex-1">
                  <Label className="text-sm leading-4 dark:text-gray-200 text-[#808081] capitalize">
                    {activity?.type}
                  </Label>
                  <P1 className="leading-[18px] dark:text-gray-200 text-[#101010]">
                    {activity?.title}
                  </P1>
                </div>
                <P1 className="w-20 text-center text-[#474747] dark:text-gray-300">
                  {activity?.date}
                </P1>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </UniCard>
  );
};

export default CActivityCard;
