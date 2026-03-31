import { useState } from 'react';
import SearchComponent from '@/shared/ui/SearchComponent';

export function ServicesTabSearch() {
  const [searchValue, setSearchValue] = useState('');

  return <SearchComponent title="Services Enabled" searchTerm={searchValue} setSearchTerm={setSearchValue} />;
}
