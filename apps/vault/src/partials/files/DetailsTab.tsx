import React, { useState } from 'react';
import {
  Button,
  Image,
  Card,
  CardBody,
  Textarea,
  CardHeader,
  Chip,
  Avatar,
  AvatarGroup,
  Divider,
} from '@heroui/react';
import SecurityLimitionModal from '@/components/modals/SecurityLimitionModal';
import ShareModal from '@/components/modals/ShareModal';

// Lucide icons
import { Download, Star, Trash2, Share2, Tag, Users, Shield, Info } from 'lucide-react';

// Define the type for the data object
interface DetailsTabData {
  imageUrl: string;
  tags: string[];
  accessInfo: {
    avatars: string[];
    manageAccessUrl: string;
  };
  securityLimitation: {
    accessLevel: string;
    sharingOutside: string;
    sharedWith: string;
    expiration?: {
      type: string;
      startDate?: string;
      endDate?: string;
      durationDays?: number;
      durationHours?: number;
    };
  };
  metadata: {
    type: string;
    size: string;
    storageUsed: string;
    owner: string;
    modified: string;
    opened: string;
    created: string;
    description: string;
  };
}

// Props type for the component
interface DetailsTabProps {
  data: DetailsTabData;
}

// Main component
const DetailsTab: React.FC<DetailsTabProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [securityData, setSecurityData] = useState(data.securityLimitation);

  const handleSave = (formData: any) => {
    setIsOpen(false);
  };

  const handleSecuritySave = (formData: any) => {
    setSecurityData(formData);
    setIsSecurityModalOpen(false);
  };

  return (
    <div className="">
      {/* Image Section */}
      <div className="w-full aspect-video rounded-md overflow-hidden space-y-6 pt-2">
        <Image isZoomed alt="HeroUI hero Image" src={data.imageUrl} />
      </div>
      <div className=" flex items-center gap-3 justify-center py-6">
        <Button isIconOnly className="bg-blue-100 text-blue-700 rounded-xl" aria-label="Download">
          <Download className="w-5 h-5" />
        </Button>
        <Button isIconOnly className="bg-yellow-100 text-yellow-600 rounded-xl" aria-label="Favorite">
          <Star className="w-5 h-5" />
        </Button>
        <Button isIconOnly className="bg-red-100 text-red-600 rounded-xl" aria-label="Delete">
          <Trash2 className="w-5 h-5" />
        </Button>
        <Button isIconOnly className="bg-gray-100 text-black rounded-xl" aria-label="Share" onPress={() => setIsOpen(true)}>
          <Share2 className="w-5 h-5" />
        </Button>
      </div>

      {/* Tags */}
      <div className="py-4 flex items-start flex-col gap-4 justify-center">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-defult-500 dark:text-gray-300" />
          <h1 className="text-sm font-semibold text-defult-500 dark:text-gray-300 ">Tags</h1>
        </div>
        <div className="flex gap-2">
          {data.tags.map((tag, index) => (
            <Chip
              key={index}
              color="success"
              classNames={{
                base: "bg-[#FFF4E3] ",
                content: "text-warning dark:text-gray-500",
              }}
            >
              {tag}
            </Chip>
          ))}
        </div>
      </div>

      {/* Access Info */}
      <div className="mt-4 flex items-start flex-col gap-4 justify-center">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-defult-500 dark:text-gray-300" />
          <h1 className="text-sm font-semibold text-defult-500 dark:text-gray-300">Who Has Access</h1>
        </div>
        <AvatarGroup isBordered max={3}>
          {data.accessInfo.avatars.map((avatar, index) => (
            <Avatar key={index} src={avatar} />
          ))}
        </AvatarGroup>
        <div className="py-4 w-[100%]">
          <Button onPress={() => setIsOpen(true)} color="primary" radius="full" className="mt-2 w-full">
            Manage Access
          </Button>
        </div>
      </div>

      <Divider />

      {/* Security Limitation */}
      <div className="py-6 ">
        <div className='flex items-center gap-2'>
          <Shield className="w-5 h-5 text-defult-500 dark:text-gray-300" />
          <h1 className="text-sm font-semibold text-defult-500 dark:text-gray-300">Security Limitation</h1>
        </div>

        <Card shadow='sm' className="max-w-full mt-4 my-4 bg-transparent">
          <CardHeader className="flex gap-3 flex-col items-start">
            <div className="flex flex-col">
              <p className="text-sm font-semibold text-defult-500 dark:text-gray-300 ">Access level</p>
              <p className="text-sm text-defult-500 dark:text-gray-300">{securityData.accessLevel}</p>
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold text-defult-500 dark:text-gray-300">Sharing Outside the Organization</p>
              <p className="text-sm text-defult-500 dark:text-gray-300">{securityData.sharingOutside}</p>
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold text-defult-500 dark:text-gray-300">Shared</p>
              <p className="text-sm text-defult-500 dark:text-gray-300">{securityData.sharedWith}</p>
            </div>
            {securityData.expiration && (
              <div className="flex flex-col">
                <p className="text-sm font-semibold text-defult-500 dark:text-gray-300">Expiration</p>
                {securityData.expiration.type === "specific" ? (
                  <div>
                    {securityData.expiration.startDate && securityData.expiration.endDate && (
                      <p className="text-sm text-defult-500 dark:text-gray-300">
                        From {securityData.expiration.startDate} to {securityData.expiration.endDate}
                        {securityData.expiration.durationDays && (
                          <span> ({securityData.expiration.durationDays} days)</span>
                        )}
                        {securityData.expiration.durationHours && (
                          <span> ({securityData.expiration.durationHours} hours)</span>
                        )}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-defult-500 dark:text-gray-300">{securityData.expiration.type}</p>
                )}
              </div>
            )}
          </CardHeader>
          <CardBody>
            <Button
              color="primary"
              variant="bordered"
              radius="full"
              className="w-[80%]"
              onPress={() => setIsSecurityModalOpen(true)}
            >
              Manage Limitation
            </Button>
            {/* Security Limition Modal */}
            <SecurityLimitionModal
              isOpen={isSecurityModalOpen}
              onClose={() => setIsSecurityModalOpen(false)}
              onSave={handleSecuritySave}
              data={securityData}
            />
          </CardBody>
        </Card>
      </div>

      <Divider />

      {/* File Metadata */}
      <div className="py-6">
        <div className="flex items-center gap-2">
          <Info className="w-6 h-6 text-defult-500 dark:text-gray-300" />
          <h1 className='text-sm font-semibold text-defult-500 dark:text-gray-300'>Security Limitation</h1>
        </div>
        <div className="space-y-3 py-4">
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-defult-500 dark:text-gray-300">Type</p>
            <p className="text-sm text-defult-500 dark:text-gray-300">{data.metadata.type}</p>
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-defult-500 dark:text-gray-300 ">Size</p>
            <p className="text-sm text-defult-500 dark:text-gray-300">{data.metadata.size}</p>
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-defult-500 dark:text-gray-300">Storage Used</p>
            <p className="text-sm text-defult-500 dark:text-gray-300">{data.metadata.storageUsed}</p>
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-defult-500 dark:text-gray-300">Owner</p>
            <p className="text-sm text-defult-500 dark:text-gray-300">{data.metadata.owner}</p>
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-defult-500 dark:text-gray-300">Modified</p>
            <p className="text-sm text-defult-500 dark:text-gray-300">{data.metadata.modified}</p>
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-defult-500 dark:text-gray-300">Opened</p>
            <p className="text-sm text-defult-500 dark:text-gray-300">{data.metadata.opened}</p>
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-defult-500 dark:text-gray-300">Created</p>
            <p className="text-sm text-defult-500 dark:text-gray-300">{data.metadata.created}</p>
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-defult-500 dark:text-gray-300 mb-2">Description</p>
            <Textarea
              className="max-w-xs"
              placeholder="Enter your description"
              variant="faded"
              defaultValue={data.metadata.description}
            />
          </div>
          {/* Share Modal */}
          <ShareModal
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            onSave={handleSave}
          />
        </div>
      </div>
    </div>
  );
};

export default DetailsTab;