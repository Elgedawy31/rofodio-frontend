import React from 'react';
import RecentItem from './RecentItem';

const RecentFolders = [
  {
    id: 0,
    type: 'DOC',
    size: 30,
  },
  {
    id: 1,
    type: 'pdf',
    size: 30,
  },
  {
    id: 2,
    type: 'image',
    size: 30,
  },
  {
    id: 3,
    type: 'video',
    size: 30,
  },
  {
    id: 4,
    type: 'audio',
    size: 30,
  },
];

function RecentItems(): React.ReactElement {
  return (
    <div className="space-y-4">
      {/* main head  */}
      <h2 className="text-mainText font-semibold text-xl">Recent Folders</h2>
      <div className="grid grid-cols-5 gap-4 overflow-x-auto">
        {RecentFolders?.map(item => <RecentItem item={item} />)}
      </div>
    </div>
  );
}

export default RecentItems;
