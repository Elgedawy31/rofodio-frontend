import React, { useState, useRef, useEffect } from "react";
import { Phone, X, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { countries } from "../../../../../packages/ui/components/Countires";
import CountryDropdown from "@rofodio/ui/country-dropdown";
import { UseCall } from "../../context/CallContext";
import axios from "axios";
import { getAuthHeaders } from "@rofodio/utils/utils";
import Cookies from "js-cookie";
import { useSelector } from "react-redux";
import { RootState } from "@/store/Store";

interface Country {
  name: string;
  code: string;
  flag: string;
  countryCode?: string; // Make this optional to accommodate existing usage
}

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
interface MouseEvent {
  target: EventTarget | null;
}

interface NewCallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function NewCallModal({ isOpen, onClose }: NewCallModalProps) {
  const { initiateCall, twilioData, callStatus, generateTwilioToken } = UseCall();
  const { user } = useSelector((state: RootState) => state.auth);

  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const [systemNumbers, setSystemNumbers] = useState<SystemNumber[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSystemNumber, setSelectedSystemNumber] = useState<string | null>(null);
  const [isSystemNumberDropdownOpen, setIsSystemNumberDropdownOpen] = useState(false);
  const token = Cookies.get("token");


  const fetchSystemNumbers = async () => {
    setIsLoading(true);
    try {
      //backend not ready for admin to make call from any number
      // const apiUrl = user?.isWorkspaceAdmin ? `/phone/system-numbers?page=1&limit=9999` : '/users/me';
      const apiUrl = '/users/me';
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}${apiUrl}`,
        getAuthHeaders()
      );

      setSystemNumbers(
        response.data?.phone?.numbers.map((number: string) => ({
          phoneNumber: number,
        }))
      );
      //backend not ready for admin to make call from any number
      // if (user?.isWorkspaceAdmin) {
      //   setSystemNumbers(response.data?.systemNumbers);
      // } else {
      //   setSystemNumbers(
      //     response.data?.phone?.numbers.map((number: string) => ({
      //       phoneNumber: number,
      //     }))
      //   );
      // }

      // Set the first number as default if available
      if (response?.data?.systemNumbers?.length > 0) {
        setSelectedSystemNumber(response.data.systemNumbers[0].phoneNumber);
        generateTwilioToken(token || "", response.data.systemNumbers[0].phoneNumber);
      }
    } catch (error) {
      console.error("Error fetching system numbers:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch system numbers when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchSystemNumbers();
    }
  }, [isOpen]);

  // Set the first system number as default and generate token
  useEffect(() => {
    if (systemNumbers.length > 0 && !selectedSystemNumber) {
      setSelectedSystemNumber(systemNumbers[0].phoneNumber);
      generateTwilioToken(token || "", systemNumbers[0].phoneNumber);
    }
  }, [systemNumbers, token]);



  const handleSystemNumberChange = (number: string) => {
    setSelectedSystemNumber(number);
    generateTwilioToken(token || "", '+' + number);
    setIsSystemNumberDropdownOpen(false);
  };

  const handleNumberClick = (num: number | string) => {
    setPhoneNumber((prev) => {
      if (prev === "" && num === 0) return "";
      return prev + num;
    });
    inputRef.current?.focus();
  };

  const handleDelete = () => {
    setPhoneNumber((prev) => prev.slice(0, -1));
    inputRef.current?.focus();
  };

  const handleCall = () => {
    const fullNumber = selectedCountry.code + phoneNumber;
    initiateCall(fullNumber);
    onClose();
    setIsCountryDropdownOpen(false);
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
      setIsCountryDropdownOpen(false);
    }
  };

  React.useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      inputRef.current?.focus();
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="z-50 fixed inset-0 bg-black/50 flex items-center justify-center">
      <div
        ref={modalRef}
        className="bg-white dark:bg-gray-800 rounded-xl p-6 w-[400px] shadow-lg"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-4">
            <button className="font-medium text-primary-500">Call now</button>
            <button
              className="font-medium text-gray-400"
              onClick={() => {
                navigate("/communication/contacts/new", { state: { data: selectedCountry.code + phoneNumber } });
                setIsCountryDropdownOpen(false);
                onClose();
              }}
            >
              Add contact
            </button>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* System Number Dropdown */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Call from
          </label>
          <div className="relative">
            <button
              onClick={() => setIsSystemNumberDropdownOpen(!isSystemNumberDropdownOpen)}
              className="w-full flex items-center justify-between p-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-left"
            >
              {isLoading ? (
                <span className="text-gray-500">Loading numbers...</span>
              ) : selectedSystemNumber ? (
                <span>{selectedSystemNumber}</span>
              ) : (
                <span className="text-gray-500">Select a number</span>
              )}
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </button>

            {isSystemNumberDropdownOpen && (
              <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-auto">
                {systemNumbers.length === 0 ? (
                  <div className="p-2 text-gray-500">No numbers available</div>
                ) : (
                  systemNumbers.map((number) => (
                    <button
                      key={number.phoneNumber}
                      onClick={() => handleSystemNumberChange(number.phoneNumber)}
                      className={`w-full text-left p-2 hover:bg-gray-100 dark:hover:bg-gray-700 ${selectedSystemNumber === number.phoneNumber ? 'bg-gray-100 dark:bg-gray-700' : ''
                        }`}
                    >
                      {number.phoneNumber}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Status Display */}
        {callStatus && (
          <div className={`${phoneNumber ? '' : 'mb-7'} text-center font-medium text-gray-600 dark:text-gray-300`}>
            {callStatus}
          </div>
        )}

        {phoneNumber && (
          <div className="w-full flex justify-end mb-1">
            <button
              onClick={handleDelete}
              className=" text-gray-500 hover:text-gray-700 p-0.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l18 0"
                />
              </svg>
            </button>
          </div>
        )}
        {/* Phone number input */}
        <div className="flex items-center gap-2 mb-10 relative">
          <div className="flex items-center gap-2 w-full relative">
            <CountryDropdown
              selectedCountry={selectedCountry}
              onSelectCountry={setSelectedCountry}
              isOpen={isCountryDropdownOpen}
              onToggle={() => setIsCountryDropdownOpen((prev) => !prev)}
              onClose={() => setIsCountryDropdownOpen(false)}
              highlightedIndex={highlightedIndex}
              onHighlightIndex={setHighlightedIndex}
              inputRef={inputRef}
            />
            <input
              ref={inputRef}
              type="text"
              value={phoneNumber}
              onChange={(e) => {
                const value = e.target.value;
                if (/^\d*$/.test(value)) {
                  if (value.length === 1 && value === "0") {
                    setPhoneNumber("");
                  } else {
                    setPhoneNumber(value);
                  }
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && phoneNumber && twilioData?.phoneNumber) {
                  handleCall();
                }
              }}
              placeholder="Enter phone number"
              className="w-full text-2xl font-medium focus:outline-none bg-transparent p-2 rounded-md border border-gray-300 dark:border-gray-700 focus:border-primary-500 dark:focus:border-primary-500 transition-colors"
            />
          </div>
        </div>

        {/* Keypad */}
        <div className="relative">

          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, "*", 0, "#"].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberClick(num)}
                className="w-full h-14 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-900 dark:hover:bg-gray-700 text-black dark:text-white text-xl font-medium transition-colors"
              >
                {num}
              </button>
            ))}
          </div>

          {/* Call button */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleCall}
              disabled={!phoneNumber || !twilioData?.phoneNumber}
              className={`w-14 h-14 rounded-full flex items-center justify-center text-white transition-colors ${phoneNumber && twilioData?.phoneNumber
                ? "bg-green-500 hover:bg-green-600"
                : "bg-gray-300 cursor-not-allowed"
                }`}
              title={
                !twilioData?.phoneNumber
                  ? "No phone number assigned"
                  : "Make call"
              }
            >
              <Phone className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NewCallModal;
