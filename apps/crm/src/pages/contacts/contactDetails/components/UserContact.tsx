import { Avatar, Card, CardBody, CardFooter, CardHeader } from "@heroui/react";
import { Bookmark, Mail, MapPin, Phone } from "lucide-react";

import UniCard from "@rofodio/ui/uni-card";
import { H2, Label, P1 } from "@rofodio/ui/typography";
import Contact from "@/types/contact.type";

import { Icon } from "@/utils/iconUtils";
import { truncateText } from '@rofodio/utils/truncate.tsx';

const UserContact = ({ contact }: { contact: Contact }) => {
    return (
        <UniCard className="h-full max-h-[500px] overflow-hidden">
            <Card
                classNames={{
                    base: "h-full shadow-none bg-transparent overflow-auto",
                    header: "p-0",
                    body: "px-2 py-6 h-fit overflow-y-visible",
                    footer: "p-0 overflow-visible",
                }}
            >
                <CardHeader>
                    <div className="w-full flex flex-col items-center">
                        <Avatar
                            radius="full"
                            src={contact?.image?.url}
                            className="w-16 h-16"
                        />
                        <div className="relative group">
                            <H2 className="text-sm mt-4 text-center">
                                {truncateText(contact?.fullName, 30)}
                            </H2>
                            {contact?.fullName?.length > 30 && (
                                <div className="absolute bottom-full -mb-1 hidden group-hover:block w-max max-w-xs p-1 bg-gray-800 text-white text-[10px] rounded-md shadow-lg dark:bg-gray-200 dark:text-black">
                                    {contact?.fullName}
                                </div>
                            )}
                        </div>
                        {contact?.status && (
                            <div
                                className={`inline-flex items-center rounded-full pr-2`}
                                style={{
                                    backgroundColor: contact?.status?.bgColor,
                                    color: contact?.status?.color,
                                }}
                            >
                                <div className="flex items-center justify-center w-6 h-6 rounded-full cursor-pointer">
                                    <Icon name={contact?.status?.icon} />
                                </div>
                                <span className="mx-2 text-xs sm:text-sm  ">
                                    {contact?.status?.name}
                                </span>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardBody>
                    <div className="space-y-6">
                        <div className="flex gap-4 items-center">
                            <Mail color="#808081" />
                            <div>
                                <Label className="text-xs sm:text-sm leading-4 dark:text-gray-200 text-[#808081] capitalize">
                                    email
                                </Label>
                                <P1 className="text-xs sm:text-sm leading-[18px] dark:text-gray-200 text-[#101010]">
                                    {contact?.contacts?.email}
                                </P1>
                            </div>
                        </div>
                        <div className="flex gap-4 items-center">
                            <Phone color="#808081" />
                            <div>
                                <Label className="text-xs sm:text-sm leading-4 dark:text-gray-200 text-[#808081] capitalize">
                                    Phone Number
                                </Label>
                                <P1 className="text-xs sm:text-sm leading-[18px] dark:text-gray-200 text-[#101010]">
                                    {contact?.contacts?.phone || contact?.contacts?.mobile || "Not Provided"}
                                </P1>
                            </div>
                        </div>
                        <div className="flex gap-4 items-center">
                            <Bookmark color="#808081" />
                            <div>
                                <Label className="text-xs sm:text-sm leading-4 dark:text-gray-200 text-[#808081] capitalize">
                                    industry
                                </Label>
                                <P1 className="text-xs sm:text-sm leading-[18px] dark:text-gray-200 text-[#101010]">
                                    {contact?.industry || "Not Provided"}
                                </P1>
                            </div>
                        </div>
                        <div className="flex gap-4 items-center">
                            <MapPin color="#808081" />
                            <div>
                                <Label className="text-xs sm:text-sm leading-4 dark:text-gray-200 text-[#808081] capitalize">
                                    Location
                                </Label>
                                {contact?.address && (contact?.address?.line1.trim().length > 0 || contact?.address?.line2.trim().length > 0 || contact?.address?.city.trim().length > 0 || contact?.address?.state.trim().length > 0) ? (
                                    <P1 className="text-xs sm:text-[10px] leading-[18px] dark:text-gray-200 text-[#101010]">
                                        {`${contact?.address?.line1.trim().length > 0 ? contact?.address?.line1 : ""}`}
                                        {`${contact?.address?.line2.trim().length > 0 ? "," + contact?.address?.line2 : ""}`}
                                        {`${contact?.address?.city.trim().length > 0 ? "," + contact?.address?.city : ""}`}{`${contact?.address?.state.trim().length > 0 ? "," + contact?.address?.state : ""}`}
                                    </P1>
                                ) :
                                    <P1 className="text-xs sm:text-sm leading-[18px] dark:text-gray-200 text-[#101010]">No Address Provided</P1>
                                }
                            </div>
                        </div>
                    </div>
                </CardBody>
                <CardFooter>
                    <div className="flex flex-wrap gap-2">
                        {contact?.tags?.map((tag) => (
                            <div
                                key={tag?.name}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs sm:text-sm"
                                style={{
                                    backgroundColor: tag?.bgColor,
                                    color: tag?.color,
                                }}
                            >
                                {tag?.icon && <Icon name={tag?.icon} />}
                                {tag?.name}
                            </div>
                        ))}
                    </div>
                </CardFooter>
            </Card>
        </UniCard>
    );
};

export default UserContact;
