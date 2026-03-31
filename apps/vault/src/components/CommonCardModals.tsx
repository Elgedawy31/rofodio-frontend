import { useState } from 'react';
import ShareModal from './modals/ShareModal';
import SecurityLimitionModal from './modals/SecurityLimitionModal';
import AddTagModal from './modals/AddTagModal';
import DeleteModal from './modals/DeleteModal';
import { Input } from '@heroui/react';
import UniModal from './modals/UniModal';
import type { FileItem } from './UniTable';
import MovieFileModal from './modals/MovieFileModal';

interface CommonCardModalsProps {
  item: FileItem;
  modalStates: {
    share: boolean;
    rename: boolean;
    addTags: boolean;
    move: boolean;
    security: boolean;
    delete: boolean;
  };
  onModalClose: (modalType: keyof CommonCardModalsProps['modalStates']) => void;
  onModalSave?: (modalType: string, data: any) => void;
}

const CommonCardModals = ({
  item,
  modalStates,
  onModalClose,
  onModalSave
}: CommonCardModalsProps) => {
  const [renameValue, setRenameValue] = useState(item?.name || '');

  const handleModalSave = (modalType: string, data: any) => {
    onModalSave?.(modalType, data);
    onModalClose(modalType as keyof CommonCardModalsProps['modalStates']);
  };

  return (
    <>
      {/* Share Modal */}
      {modalStates.share && <ShareModal
        isOpen={modalStates.share}
        onClose={() => onModalClose('share')}
        onSave={(data) => handleModalSave('share', data)}
      />
      }
      {/* Rename Modal */}
      {modalStates.rename && <UniModal
        isOpen={modalStates.rename}
        onClose={() => onModalClose('rename')}
        title="Rename Folder"
        onSave={() => handleModalSave('rename', { name: renameValue })}
        saveButtonText="Rename"
        cancelButtonText="Cancel"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Folder Name"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            variant="bordered"
            placeholder="Enter folder name"
          />
        </div>
      </UniModal>}

      {/* Add Tags Modal */}
      {modalStates.addTags && <AddTagModal
        isOpen={modalStates.addTags}
        onClose={() => onModalClose('addTags')}
        onSave={(data) => handleModalSave('addTags', data)}
      />}

      {/* Move Modal */}
      {modalStates.move && <MovieFileModal
        isOpen={modalStates.move}
        onClose={() => onModalClose('move')}
        onSave={() => { }}
      />}


      {/* Security Limitation Modal */}
      {modalStates.security && <SecurityLimitionModal
        isOpen={modalStates.security}
        onClose={() => onModalClose('security')}
        onSave={(data) => handleModalSave('security', data)}
      />}

      {/* Delete Modal */}
      {modalStates.delete && <DeleteModal
        isOpen={modalStates.delete}
        onClose={() => onModalClose('delete')}
        onSave={(data) => handleModalSave('delete', data)}
        msg={`Are you sure you want to delete "${item?.name}"?`}
      />}

    </>
  );
};

export default CommonCardModals;
