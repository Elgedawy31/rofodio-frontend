import React from "react";
import ModalBlank from "@rofodio/ui/modal-blank";
import EmailNewUser from "./EmailNewUser";

interface AddEmailModalProps {
  userId: string | undefined;
  onClose: () => void;
  setModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  modalOpen: boolean;
}

const AddEmailModal = ({
  userId,
  onClose,
  setModalOpen,
  modalOpen,
}: AddEmailModalProps) => {
  const handleClose = () => {
    setModalOpen(false);
    if (onClose) onClose();
  };

  return (
    <ModalBlank
      id="email-new-user-modal"
      modalOpen={modalOpen}
      setModalOpen={setModalOpen}
    >
      <EmailNewUser userId={userId} onClose={handleClose}
      />
    </ModalBlank>
  );
};

export default AddEmailModal;
