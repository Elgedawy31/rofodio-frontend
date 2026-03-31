import React, { useState, useEffect, useRef } from "react";
import { PhoneCall, X } from "lucide-react";
import { UseCall } from "host/call-context";
import showToast from "@rofodio/utils/show-toast";

interface SystemNumber {
  friendlyName: string;
  phoneNumber: string;
  capabilities: {
    voice: boolean;
    SMS: boolean;
    MMS: boolean;
  };
  isAssigned: boolean;
  assignedTo?: {
    name?: {
      first: string;
      last: string;
    };
    id?: string;
  };
}

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPhoneNumber: string;
  systemNumbers: SystemNumber[];
  isLoading: boolean;
  token: string | undefined;
  selectedSystemNumber: any;
  setSelectedSystemNumber: any
}

const CallModal = ({
  isOpen,
  onClose,
  selectedPhoneNumber,
  systemNumbers,
  isLoading,
  token,
  selectedSystemNumber,
  setSelectedSystemNumber
}: CallModalProps) => {
  const { initiateCall, generateTwilioToken } = UseCall();
  const modalRef = useRef<HTMLDivElement>(null);

  // Set the first system number as default and generate token when numbers are loaded
  useEffect(() => {
    if (systemNumbers.length > 0 && !selectedSystemNumber) {
      const firstNumber = systemNumbers[0].phoneNumber;
      setSelectedSystemNumber(firstNumber);

      // Generate token with the first number when modal opens
      if (token) {
        // @ts-ignore - The function accepts a second parameter for the phone number
        generateTwilioToken(token, firstNumber).catch((error: any) => {
          console.error("Error generating token:", error);
          showToast("Failed to generate call token. Please try again.", "error");
        });
      }
    }
  }, [systemNumbers, selectedSystemNumber, token, generateTwilioToken]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleSystemNumberChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    const selectedNumber = e.target.value;
    setSelectedSystemNumber(selectedNumber);

    // Generate token immediately when user selects a number
    if (token) {
      // @ts-ignore - The function accepts a second parameter for the phone number
      generateTwilioToken(token, selectedNumber).catch((error: any) => {
        console.error("Error generating token:", error);
        showToast("Failed to generate call token. Please try again.", "error");
      });
    }
  };

  const handleInitiateCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedPhoneNumber && selectedSystemNumber) {
      // Token is already generated, just initiate the call
      initiateCall(selectedPhoneNumber);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="z-50 fixed inset-0 bg-black/50 flex items-center justify-center"
      onClick={(e) => e.stopPropagation()}
    >
      <div
        ref={modalRef}
        className="bg-white dark:bg-gray-800 rounded-xl p-6 w-[400px] shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-medium text-lg">Call Contact</h3>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="text-gray-500 dark:text-gray-300 hover:text-gray-700 p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Contact Phone Number */}
        <div className="mb-4" onClick={(e) => e.stopPropagation()}>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Contact Number
          </label>
          <div className="p-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800">
            {selectedPhoneNumber}
          </div>
        </div>

        {/* System Number Dropdown */}
        <div className="mb-6" onClick={(e) => e.stopPropagation()}>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Call from
          </label>
          <div className="relative">
            <select
              value={selectedSystemNumber || ""}
              onChange={handleSystemNumberChange}
              className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
              disabled={isLoading}
              onClick={(e) => e.stopPropagation()}
            >
              {isLoading ? (
                <option className='dark:bg-gray-800'>Loading numbers...</option>
              ) : systemNumbers.length === 0 ? (
                <option className='dark:bg-gray-800'>No numbers available</option>
              ) : (
                systemNumbers.map((number) => (
                  <option className='dark:bg-gray-800' key={number.phoneNumber} value={number.phoneNumber}>
                    {number.phoneNumber}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Call Button */}
        <div className="flex justify-center" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={handleInitiateCall}
            disabled={!selectedPhoneNumber || !selectedSystemNumber || isLoading}
            className={`px-4 py-2 rounded-md flex items-center justify-center gap-2 text-white transition-colors ${!selectedPhoneNumber || !selectedSystemNumber || isLoading
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-green-500 hover:bg-green-600"
              }`}
          >
            <PhoneCall className="w-5 h-5" />
            Call
          </button>
        </div>
      </div>
    </div>
  );
};

export default CallModal;
