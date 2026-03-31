import { Tab, Tabs } from '@heroui/react';

const UsersTabs = ({ selected, setSelected }: { selected: string; setSelected: (tab: 'users' | 'roles') => void }) => {
  return (
    <Tabs
      selectedKey={selected}
      onSelectionChange={key => setSelected(key as 'users' | 'roles')}
      variant="underlined"
      aria-label="Users and roles navigation tabs"
      classNames={{
        tabList: 'w-full relative rounded-none p-0 border-b border-divider',
        cursor: 'w-full bg-[#FF7615]',
        tab: 'w-[123px] sm:w-[193px] h-10 px-0 h-12',
        tabContent: 'group-data-[selected=true]:text-[#FF7615]',
      }}>
      <Tab key="users" title="Users" />
      <Tab key="roles" title="Roles" />
    </Tabs>
  );
};

export default UsersTabs;
