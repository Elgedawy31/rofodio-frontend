import UniModal from "./UniModal"

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data:any) => void;
  msg:string
}

function DeleteModal({isOpen, onClose, onSave , msg}: DeleteModalProps) {
  return (
    <div>
      <UniModal
        isOpen={isOpen}
        onClose={onClose}
        title=" Delete password for coursera.com ?"
        onSave={onSave}
        saveButtonText="Delete"
        cancelButtonText="Cancel"
        isLoading={false}
        forDelete={true}
        >
        <p className="text-secondaryText">{msg}</p>
        </UniModal>
    </div>
  )
}

export default DeleteModal