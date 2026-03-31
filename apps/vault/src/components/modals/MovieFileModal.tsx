import { Select, SelectItem } from '@heroui/react';
import { useState } from 'react';
import CustomTabs from '../../components/CustomTabs';
import FolderIcon from '../../components/FolderIcon';
import UniModal from './UniModal';
interface MovieFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
}

interface LocationData {
  key: string;
  label: string;
}

interface FolderItem {
  id: string;
  name: string;
}

function MovieFileModal({ isOpen, onClose, onSave }: MovieFileModalProps) {
  const [activeTab, setActiveTab] = useState<string>("drive");
  
  const fileLocations: LocationData[] = [
    { key: "drive", label: "Drive" },
    { key: "thisPc", label: "This PC" },
    { key: "desktop", label: "Desktop" },
  ];
  
  const tabs = fileLocations.map(location => ({
    id: location.key,
    label: location.label
  }));
  
  // Folder data for each tab
  const driveFolders: FolderItem[] = [
    { id: "screenshots1", name: "Screenshots" },
    { id: "screenshots2", name: "Screenshots" },
    { id: "screenshots3", name: "Screenshots" },
    { id: "screenshots4", name: "Screenshots" }
  ];
  
  const thisPcFolders: FolderItem[] = [
    { id: "documents", name: "Documents" },
    { id: "downloads", name: "Downloads" },
    { id: "pictures", name: "Pictures" },
    { id: "videos", name: "Videos" }
  ];
  
  const desktopFolders: FolderItem[] = [
    { id: "projects", name: "Projects" },
    { id: "work", name: "Work" },
    { id: "personal", name: "Personal" },
    { id: "screenshots", name: "Screenshots" }
  ];

  return (
    <div>
      <UniModal
        isOpen={isOpen}
        onClose={onClose}
        title=" Move UI/UX.PDF"
        onSave={onSave}
        saveButtonText="Move"
        cancelButtonText="Cancel"
        isLoading={false}
        size='2xl'
      >
        <div className="space-y-4">
          <div className="flex gap-2 items-center">
            <h4>Current Location</h4>
            <Select
              className="max-w-36 min-w-36 sm:flex-1"
              variant="bordered"
              radius="full"
              defaultSelectedKeys={["drive"]}
              labelPlacement={'outside-left'}
              placeholder="locations"
            >
              {fileLocations.map(item => (
                <SelectItem key={item.key}>{item.label}</SelectItem>
              ))}
            </Select>
          </div>
          
          <div className="mt-6">
            <CustomTabs 
              tabs={tabs} 
              activeTab={activeTab} 
              onChange={(tabId) => setActiveTab(tabId.toString())}
            >
              {activeTab === "drive" && (
                <div className="p-4">
                  <div className="space-y-4">
                    {driveFolders.map((folder) => (
                      <div 
                        key={folder.id} 
                        className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-md cursor-pointer"
                      >
                        <FolderIcon color="#5A9CFF" />
                        <span className="text-gray-700">{folder.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {activeTab === "thisPc" && (
                <div className="p-4">
                  <div className="space-y-4">
                    {thisPcFolders.map((folder) => (
                      <div 
                        key={folder.id} 
                        className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-md cursor-pointer"
                      >
                        <FolderIcon color="#5A9CFF" />
                        <span className="text-gray-700">{folder.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {activeTab === "desktop" && (
                <div className="p-4">
                  <div className="space-y-4">
                    {desktopFolders.map((folder) => (
                      <div 
                        key={folder.id} 
                        className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-md cursor-pointer"
                      >
                        <FolderIcon color="#5A9CFF" />
                        <span className="text-gray-700">{folder.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CustomTabs>
          </div>
        </div>
      </UniModal>
    </div>
  );
}

export default MovieFileModal;
