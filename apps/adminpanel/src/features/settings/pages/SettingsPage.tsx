import { Card, CardBody, Tabs, Tab } from '@heroui/react';
import { CompanyTab, GeneralTab } from '../components';

export const SettingsPage = () => {
  return (
    <div className="p-6 space-y-6">
      <Card className="p-6 dark:bg-gray-800/50">
        <CardBody>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Settings</h1>
          <Tabs variant="underlined">
            <Tab className="text-base bg-transparent font-semibold" key="general" title="General">
              <GeneralTab />
            </Tab>
            <Tab className="bg-transparent text-base font-semibold " key="company" title="Company">
              <CompanyTab />
            </Tab>
          </Tabs>
        </CardBody>
      </Card>
    </div>
  );
};
