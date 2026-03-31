import { Input, useDisclosure } from '@heroui/react';
import { Search as SearchIcon, SlidersHorizontal } from 'lucide-react';
import SearchModal from './SearchModal';
const Search = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  return (
    <>
      <Input
        classNames={{
          base: ['max-w-[514px]'],
          input: [
            'px-4',
            'bg-transparent',
            // 'text-black/90 dark:text-white/90',
            'placeholder:text-[#808081] dark:placeholder:text-white/60',
            'text-lg',
          ],
          innerWrapper: ['bg-transparent'],
          inputWrapper: [
            'shadow-sm',
            'bg-[#FCFCFD]',
            'dark:bg-default/60',
            'backdrop-blur-xl',
            'backdrop-saturate-200',
            'hover:bg-default-200/70',
            'dark:hover:bg-default/70',
            'group-data-[focus=true]:bg-default-200/50',
            'dark:group-data-[focus=true]:bg-default/60',
            '!cursor-text',
            'rounded-3xl',
            'h-12',
            'border',
            'border-borderColor dark:border-[#4b5563]',
          ],
        }}
        aria-label="Search"
        placeholder="Search"
        radius="lg"
        startContent={<SearchIcon size={24} className="text-[#808081] cursor-pointer" />}
        endContent={<SlidersHorizontal size={24} className="text-[#808081] cursor-pointer" onClick={onOpen} />}
        onClick={e => {
          e.preventDefault();
        }}
      />
      <SearchModal isOpen={isOpen} onClose={onClose} onSave={() => { }} />
    </>
  );
};

export default Search;
