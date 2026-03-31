import type { RootState } from '@/store/Store';
import { House } from 'lucide-react';
import { useSelector } from 'react-redux';

const MainHead = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <House size={32} />
        <h1 className="text-mainText dark:text-[#e5e7eb] font-semibold text-2xl">Dashboard</h1>
      </div>
      <h4 className="text-mainText dark:text-[#e5e7eb] font-medium text-sm">Welcome {user?.name?.first}</h4>
    </div>
  );
};

export default MainHead;
