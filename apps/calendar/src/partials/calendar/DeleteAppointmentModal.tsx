import React, { memo, useState } from "react";
import ModalBlank from "@rofodio/ui/modal-blank";

interface DeleteAppointmentModalProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  handleDelete: () => void;
  appointmentTitle: string;
}

const DeleteAppointmentModal: React.FC<DeleteAppointmentModalProps> = ({
  modalOpen,
  setModalOpen,
  handleDelete,
  appointmentTitle,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  return (
    <ModalBlank
      id="delete-appointment-modal"
      modalOpen={modalOpen}
      setModalOpen={setModalOpen}
    >
      <div className="p-5 flex space-x-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-gray-100 dark:bg-gray-700">
          <svg
            className="shrink-0 fill-current text-red-500"
            width="16"
            height="16"
            viewBox="0 0 16 16"
          >
            <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm1-3H7V4h2v5z" />
          </svg>
        </div>
        <div className="grow">
          <div className="mb-2">
            <div className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              Delete Appointment?
            </div>
          </div>
          <div className="text-sm mb-10">
            <div className="space-y-2">
              <p>
                Are you sure you want to delete the appointment "
                {appointmentTitle}"?
              </p>
              <p className="text-gray-500">This action cannot be undone.</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-end space-x-2">
            <button
              className="btn-lg border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 text-gray-800 dark:text-gray-300"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button
              className="btn-lg bg-red-500 hover:bg-red-600 text-white disabled:border-0 disabled:cursor-not-allowed "
              onClick={async () => {
                setIsDeleting(true);
                try {
                  await handleDelete();
                } finally {
                  setIsDeleting(false);
                }
              }}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <div className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Deleting ...
                </div>
              ) : (
                "Yes, Delete it"
              )}
            </button>
          </div>
        </div>
      </div>
    </ModalBlank>
  );
};

export default memo(DeleteAppointmentModal);
