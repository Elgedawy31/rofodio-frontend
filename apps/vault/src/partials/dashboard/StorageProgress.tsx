import { Progress } from '@heroui/react';
import { CloudUpload } from 'lucide-react';
import React from 'react';

const StorageProgress = ({
  max,
  used,
  progressValue,
}: {
  max: string;
  used: string;
  progressValue: number;
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CloudUpload size={28} />
          <h2 className="text-mainText dark:text-[#e5e7eb] font-semibold text-xl">Storage</h2>
        </div>
        <p className="text-mainText dark:text-[#e5e7eb] font-medium text-xl">
          {used} of {max} used
        </p>
      </div>
      <Progress aria-label="Loading..." className="h-2" value={progressValue} />
    </div>
  );
};

export default StorageProgress;
