import { useState } from 'react';
import { Card, CardBody, CardHeader, Avatar, Button, Link } from '@heroui/react';
import icon from '../../../assets/icon.png'; // Adjust the path as necessary
import { EditSetting } from '../components';
export const CompanyTab = () => {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return <EditSetting onCancel={() => setIsEditing(false)} />;
  }

  return (
    <div className=" space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Company Information</h1>
      <Card className="dark:bg-gray-800/50">
        <CardHeader className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Avatar src={icon} className="w-16 h-16" radius="lg" />
            <div>
              <h2 className="text-base font-semibold">Dev Global LLC</h2>
              <p className="text-base font-semibold text-gray-500  dark:text-gray-400">Since 2022</p>
            </div>
          </div>
          <Button variant="bordered" radius="lg" className="px-6 font-semibold" onClick={() => setIsEditing(true)}>
            Edit
          </Button>
        </CardHeader>
      </Card>

      {/* Company Details */}
      <Card className="dark:bg-gray-800/50">
        <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8 text-sm">
          <div>
            <p className=" text-base font-semibold text-gray-500 dark:text-gray-400 mb-1">Company Name</p>
            <p className="font-semibold text-base">Dev Global</p>
          </div>
          <div>
            <p className="font-semibold text-base text-gray-500 dark:text-gray-400 mb-1">Industry</p>
            <p className="font-semibold text-base">It system custom software development</p>
          </div>
          <div>
            <p className="text-base font-semibold text-gray-500 dark:text-gray-400 mb-1">Headquarters</p>
            <p className="text-base font-semibold">Wetumpuka, Alabama</p>
          </div>
          <div>
            <p className="text-base font-semibold text-gray-500 dark:text-gray-400 mb-1">Year of creation</p>
            <p className="text-base font-semibold">2022</p>
          </div>
          <div>
            <p className="text-base font-semibold text-gray-500 dark:text-gray-400 mb-1">Website</p>
            <Link
              color="primary"
              underline="hover"
              href="https://devgloballlc.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-base font-semibold ">
              https://devgloballlc.com
            </Link>
          </div>
          <div>
            <p className="text-base font-semibold text-gray-500 dark:text-gray-400 mb-1">Phone Number</p>
            <p className="text-base font-semibold">+1 334 209 4990</p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
