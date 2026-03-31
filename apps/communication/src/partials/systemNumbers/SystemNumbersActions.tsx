import { UserMinus, UserPlus } from "lucide-react";
import React, { useState, useEffect } from "react";
import AssignNumberModal from "./AssignNumberModal";
import RevokeNumberModal from "./RevokeNumberModal";
import {
  assignPhoneNumber,
  revokePhoneNumber,
  fetchSystemNumbers,
} from "@rofodio/store/workspace-slice";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AppDispatch, RootState } from "../../store/store"
import showToast from "@rofodio/utils/show-toast";

interface SystemNumbersActionsProps {
  selectedNumber: string;
  isAssigned: boolean;
  assigneUserId: string;
  pagination?: any
}

const SystemNumbersActions: React.FC<SystemNumbersActionsProps> = ({
  selectedNumber,
  isAssigned,
  assigneUserId,
  pagination
}) => {
  const [isAssignNumberModalOpen, setIsAssignNumberModalOpen] = useState(false);
  const [isRevokeNumberModalOpen, setIsRevokeNumberModalOpen] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // Assign Action
  const handleAssignNumber = (userId: string) => {
    dispatch(assignPhoneNumber({ phoneNumber: selectedNumber, userId })).then(
      (res: any) => {
        if (res?.payload?.message === "Phone number assigned successfully") {
          const params = {
            search: "",
            page: pagination.pageIndex,
            limit: pagination.pageSize,
          };
          setIsAssignNumberModalOpen(false);
          showToast("Phone number assigned successfully!", "success");
          dispatch(fetchSystemNumbers(params));
        }
        else if (res?.payload?.message === "User already has a phone number assigned") {
          showToast("User already has a phone number assigned", "error");
        }
        else {
          showToast(res?.payload?.message || "Failed to assign number. Please try again later.", "error");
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

  const { assignStatus, revokeStatus } = useSelector(
    (state: RootState) => state.phoneNumbers
  );





  return (
    <>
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
    </>
  );
};

export default SystemNumbersActions;
