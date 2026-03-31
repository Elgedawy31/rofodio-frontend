import React from 'react';

const UserInfo = () => {
  const personalInfo = [
    { label: 'First Name', value: 'Nouran' },
    { label: 'Last Name', value: 'Khaled Abdelwahab' },
    { label: 'Email Address', value: 'Nouran.khaled@gmail.com' },
    { label: 'Phone Number', value: '012 079 818 17' },
    { label: 'Organization Unit', value: 'yoursolution.com' },
    { label: 'Email Usage', value: '10 GB' },
    { label: 'Creation Date', value: 'Dec 09, 2024' },
    { label: 'Activation Date', value: 'Dec 09, 2024' },
    { label: 'Last Sign in', value: '1 Day ago' },
    { label: 'Admin Role', value: 'No Roles' },
  ];

  interface InfoFieldProps {
    label: string;
    value: string;
  }

  const InfoField: React.FC<InfoFieldProps> = ({ label, value }) => (
    <div className="space-y-1">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-medium text-gray-900 dark:text-gray-100">{value}</p>
    </div>
  );

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Profile Card */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          <div className="flex items-center">
            <div className="h-24 w-24 rounded-full overflow-hidden">
              <img 
                src="https://via.placeholder.com/100" 
                alt="User" 
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="ml-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                User 1
              </h2>
            </div>
            
            <div className="ml-auto">
              <span className="inline-block px-4 py-2 rounded-full bg-green-100 text-green-800 text-sm font-medium">
                Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Information Card */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {personalInfo.map((info, index) => (
              <InfoField 
                key={index}
                label={info.label}
                value={info.value}
              />
            ))}
          </div>

          {/* About Section */}
          <div className="mt-6 space-y-1">
            <p className="text-sm text-gray-500">About</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">
              Lorem Ipsum is simply dummy text of the printing and typesetting
              industry. Lorem Ipsum has been the industry's standard dummy text.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserInfo;