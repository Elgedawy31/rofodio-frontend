import React from 'react';
import {
  Tabs,
  Tab,
  CardHeader,
} from '@heroui/react';
import DetailsTab from './DetailsTab';
import ActivityTab from './ActivityTab';
import CardContainer from "@rofodio/ui/card-container";
// Icons

const data = {
  imageUrl: 'https://heroui.com/images/hero-card-complete.jpeg',
  tags: ['VIP', 'UI/UX'],
  accessInfo: {
    avatars: [
      'https://i.pravatar.cc/150?u=a042581f4e29026024d',
      'https://i.pravatar.cc/150?u=a04258a2462d826712d',
      'https://i.pravatar.cc/150?u=a042581f4e29026704d',
    ],
    manageAccessUrl: '/manage-access',
  },
  securityLimitation: {
    accessLevel: 'Anyone in the Organization',
    sharingOutside: 'Allowed',
    sharedWith: 'Specific People',
  },
  metadata: {
    type: 'Compressed archive',
    size: '24.5 Mb',
    storageUsed: '24.5 Mb',
    owner: 'Me',
    modified: '21 Jan 2022 by me',
    opened: '21 Jan 2022 by me',
    created: '21 Jan 2022',
    description: 'This is a sample file description.',
  },
};
// Main component
const FileDetailsBar: React.FC = () => {
  return (
    <CardContainer
    >
      <div className="flex-1 max-h-[95vh] overflow-auto  overflow-y-auto">
        <Tabs
          aria-label="Tabs colors"
          color="primary"
          variant="bordered"
          className="text-mainText dark:text-[#e5e7eb] block"
          radius="full"
          classNames={{
            tabList: "flex-wrap sm:flex-nowrap",
            tab: "flex-1 min-w-0",
          }}
        >
          <Tab className="text-sm font-normal" key="details" title="Details">
            <DetailsTab data={data} />
          </Tab>
          <Tab className="text-sm font-normal" key="activity" title="Activity">
            <ActivityTab />
          </Tab>
        </Tabs>
      </div>
    </CardContainer>

  );
};

export default FileDetailsBar;