import { ShoppingCart } from "lucide-react";
import React, { useState, useEffect } from "react";
import PurchaseNumberModal from "../partials/systemNumbers/PurchaseNumberModal";
import { purchasePhoneNumber } from "../store/slices/phoneNumbersSlice";
import { useDispatch, useSelector } from "react-redux";
import showToast from "@rofodio/utils/show-toast";
import { useNavigate } from "react-router-dom";
import { AppDispatch, RootState } from "@/store/store";

const PhoneNumbersActions = ({ selectedNumber }: { selectedNumber: number }) => {
  const [isPurchaseNumberModalOpen, setIsPurchaseNumberModalOpen] =
    useState(false);
  const [selectedItemPhoneNumber, setSelectedItemPhoneNumber] = useState("");
  const { user } = useSelector((state: RootState) => state.auth);

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // Purchase Action
  const handlePurchaseNumber = (availableNumber: number) => {
    if (!user?.workspaceData?.twilio?.accountSid || !user?.isWorkspaceAdmin) return;
    dispatch(purchasePhoneNumber({ phoneNumber: availableNumber })).then(
      (res) => {
        if (res?.payload?.phoneNumber) {
          setIsPurchaseNumberModalOpen(false);
          navigate("/communication/system-numbers");
          showToast("Number purchased successfully!", "success");
        } else {
          setIsPurchaseNumberModalOpen(false);
          showToast("Failed to purchase number. Please try again later.", "error");
        }
      }
    );
  };
  const { purchaseStatus } = useSelector((state: RootState) => state.phoneNumbers);

  // useEffect(() => {
  //   if (purchaseStatus === "success") {
  //     showToast("Number purchased successfully!", "success");
  //     setIsPurchaseNumberModalOpen(false);
  //     navigate("/communication/system-numbers");
  //   } else if (purchaseStatus === "error") {
  //     showToast("Failed to purchase number. Please try again later.", "error");
  //     setIsPurchaseNumberModalOpen(false);
  //   }
  // }, [purchaseStatus]);

  return (
    <>
      <div className="bg-gray-100 rounded-full p-1 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600">
        <ShoppingCart
          className={`${user?.workspaceData?.twilio?.accountSid && user?.isWorkspaceAdmin ? "text-green-500 dark:text-green-400 cursor-pointer" : "text-gray-500 dark:text-gray-400 cursor-not-allowed"} w-4 h-4`}
          onClick={(e) => {
            e.stopPropagation();
            //  setSelectedItemPhoneNumber(item?.phoneNumber);
            if (!user?.workspaceData?.twilio?.accountSid || !user?.isWorkspaceAdmin) return;
            setIsPurchaseNumberModalOpen(true);
          }}
        />
      </div>
      {user?.workspaceData?.twilio?.accountSid && user?.isWorkspaceAdmin && <PurchaseNumberModal
        isOpen={isPurchaseNumberModalOpen}
        onClose={() => setIsPurchaseNumberModalOpen(false)}
        onConfirm={() => {
          handlePurchaseNumber(selectedNumber);
        }}
        status={purchaseStatus}
      />}
    </>
  );
};

export default PhoneNumbersActions;
