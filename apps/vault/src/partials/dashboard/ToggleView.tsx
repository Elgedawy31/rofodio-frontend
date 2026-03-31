import { Divider } from '@heroui/react';
import { LayoutGrid, List } from 'lucide-react';

interface ToggleViewProps {
  view: 'grid' | 'list';
  setView: React.Dispatch<React.SetStateAction<'grid' | 'list'>>;
}
const ToggleView = ({ view, setView }: ToggleViewProps) => {
  return (
    <div className="flex items-center justify-center gap-2 w-[101px] h-12 border border-borderColor dark:border-[#4b5563] rounded-3xl">
      <List
        size={26}
        className={`text-[#808081] cursor-pointer hover:text-primary-700 ${view === 'list' && 'text-primary-700'}`}
        onClick={() => setView('list')}
      />
      <Divider orientation="vertical" className="bg-borderColor dark:bg-[#4b5563] w-[0.5px]" />
      <LayoutGrid
        size={24}
        className={`text-[#808081] cursor-pointer hover:text-primary-700 ${view === 'grid' && 'text-primary-700'}`}
        onClick={() => setView('grid')}
      />
    </div>
  );
};

export default ToggleView;
