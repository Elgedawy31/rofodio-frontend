import { UserMinus, UserPlus, Star } from "lucide-react";
import React, { useState, useEffect } from "react";
import AssignNumberModal from "../modals/AssignNumberModal";
import RevokeNumberModal from "../modals/RevokeNumberModal";
import SetDefaultNumberModal from "../modals/SetDefaultNumberModal";
import {
  assignPhoneNumber,
  revokePhoneNumber,
  fetchSystemNumbers,
  assignDefaultWorkspaceNumber,
} from "@rofodio/store/workspace-slice";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AppDispatch, RootState } from "@/store/Store";
import showToast from "@rofodio/utils/show-toast";

interface SystemNumbersActionsProps {
  selectedNumber: string;
  isAssigned: boolean;
  assigneUserId: string;
  isWorkspaceDefault?: boolean;
  pagination?: any;
}

const SystemNumbersActions: React.FC<SystemNumbersActionsProps> = ({
  selectedNumber,
  isAssigned,
  assigneUserId,
  isWorkspaceDefault = false,
  pagination
}) => {
  const [isAssignNumberModalOpen, setIsAssignNumberModalOpen] = useState(false);
  const [isRevokeNumberModalOpen, setIsRevokeNumberModalOpen] = useState(false);
  const [isSetDefaultModalOpen, setIsSetDefaultModalOpen] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // Assign Action
  const handleAssignNumber = (userId: string) => {
    dispatch(assignPhoneNumber({ phoneNumber: selectedNumber, userId })).then(
      (res: any) => {
        setIsAssignNumberModalOpen(false);
        if (res?.payload?.message === "Phone number assigned successfully") {
          const params = {
            search: "",
            page: pagination.pageIndex,
            limit: pagination.pageSize,
          };
          showToast("Phone number assigned successfully!", "success");
          dispatch(fetchSystemNumbers(params));
        }
        else if (res?.payload?.message === "User already has a phone number assigned") {
          showToast("User already has a phone number assigned", "error");
        }
        else {
          showToast("Failed to assign number. Please try again later.", "error");
        }
      }
    );
  };

  // Revoke Action
  const handleRevokeNumber = () => {
    dispatch(
      revokePhoneNumber({ phoneNumber: selectedNumber, userId: assigneUserId })
    ).then((res: any) => {
      setIsRevokeNumberModalOpen(false);
      if (res?.payload?.message === "Phone number revoked successfully") {
        const params = {
          search: "",
          page: pagination.pageIndex,
          limit: pagination.pageSize,
        };
        showToast("Phone number revoked successfully", "success");
        dispatch(fetchSystemNumbers(params));
      } else {
        showToast("Failed to revoke number. Please try again later.", "error");
      }
    });
  };

  // Function to handle setting a number as the default for the company
  // This is just a placeholder - actual implementation would need to be added
  const handleSetDefaultNumber = () => {
    // TODO: Implement API call to set this number as the default for the company
    // Example implementation:
    dispatch(assignDefaultWorkspaceNumber({ assignedNumber: selectedNumber }))
      .then((res: any) => {
        setIsSetDefaultModalOpen(false);
        if (res?.payload?.message === `Marked ${selectedNumber} as default for your workspace`) {
          const params = {
            search: "",
            page: pagination.pageIndex,
            limit: pagination.pageSize,
          };
          showToast("Phone number set as default successfully!", "success");
          dispatch(fetchSystemNumbers(params));
        } else {
          showToast("Failed to set number as default. Please try again later.", "error");
        }
      });

  };

  const { assignStatus, revokeStatus, assignDefaultWorkspaceNumberStatus } = useSelector(
    (state: RootState) => state.workspace
  );

  return (
    <>
      <div className="flex gap-2">
        <div className="bg-gray-100 rounded-full p-1 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600">
          {isAssigned ? (
            <UserMinus
              className="text-red-500 dark:text-red-400 w-4 h-4 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setIsRevokeNumberModalOpen(true);
              }}
            />
          ) : (
            <UserPlus
              className="text-blue-500 dark:text-blue-400 w-4 h-4 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setIsAssignNumberModalOpen(true);
              }}
            />
          )}
        </div>

        {/* Button to set as default number for company */}
        <div
          className={`bg-gray-100 rounded-full p-1 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 ${isWorkspaceDefault ? 'bg-yellow-100 dark:bg-yellow-900/20' : ''
            }`}
          title={isWorkspaceDefault ? "Default company number" : "Set as default company number"}
        >
          <Star
            className={`w-4 h-4 cursor-pointer ${isWorkspaceDefault
              ? 'text-yellow-500 dark:text-yellow-400 fill-yellow-500 dark:fill-yellow-400'
              : 'text-gray-500 dark:text-gray-400'
              }`}
            onClick={(e) => {
              e.stopPropagation();
              setIsSetDefaultModalOpen(true);
            }}
          />
        </div>
      </div>
      <AssignNumberModal
        isOpen={isAssignNumberModalOpen}
        onClose={() => setIsAssignNumberModalOpen(false)}
        onConfirm={handleAssignNumber}
        status={assignStatus}
      />
      <RevokeNumberModal
        isOpen={isRevokeNumberModalOpen}
        onClose={() => setIsRevokeNumberModalOpen(false)}
        onConfirm={handleRevokeNumber}
        status={revokeStatus}
      />

      <SetDefaultNumberModal
        isOpen={isSetDefaultModalOpen}
        onClose={() => setIsSetDefaultModalOpen(false)}
        onConfirm={handleSetDefaultNumber}
        phoneNumber={selectedNumber}
        isAlreadyDefault={isWorkspaceDefault}
        status={assignDefaultWorkspaceNumberStatus}
      />
    </>
  );
};

export default SystemNumbersActions;
