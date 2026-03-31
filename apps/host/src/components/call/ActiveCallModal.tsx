import React, { useState } from "react";
import {
  X,
  Mic,
  Grid,
  StickyNote,
  Tags,
  Phone,
} from "lucide-react";
import DialPadView from "./DialPadView";
import NotesView from "./NotesView";
import TagsView from "./TagsView";
import axios from "axios";
import { Contact } from "@rofodio/types/contacts";
import { UseCall } from '../../context/CallContext'
import showToast from "@rofodio/utils/show-toast";
import { formatDuration, getAuthHeaders } from "@rofodio/utils/utils";

const ActiveCallModal = () => {

  const {
    leaveCall,
    incomingCall,
    activeCall,
    setShowActiveCall,
    showActiveCall,
    isMuted,
    toggleMute,
    callStarted,
    callStatus
  } = UseCall()

  // const isOpen = (activeCall && showActiveCall) || (incomingCall && showActiveCall) || (callStatus == 'Call ended' && showActiveCall)

  const [currentContact, setCurrentContact] = useState<Contact | null>(null);

  const [ongoingCallDuration, setOngoingCallDuration] = useState(0);
  const [view, setView] = useState("controls"); // controls, dailPad, notes, tags
  const [noteContent, setNoteContent] = useState("");
  const [noteCategory, setNoteCategory] = useState("");
  const [numberPad, setNumberPad] = useState("");
  const [displayNumber, setDisplayNumber] = useState("Unknown");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Store callSid in state so it persists after call ends
  const [callSid, setCallSid] = useState<string>("");

  // Update callSid when available from incomingCall or activeCall
  React.useEffect(() => {
    const currentCallSid = incomingCall?.parameters?.CallSid || activeCall?.parameters?.CallSid;
    if (currentCallSid) {
      setCallSid(currentCallSid);
    }
  }, [incomingCall?.parameters?.CallSid, activeCall?.parameters?.CallSid]);


  const tagOptions = ["Test list", "Important", "Work", "Personal", "Project"];

  const handleBackdropClick = (e: any): void => {
    if (e.target === e.currentTarget) {
      setShowActiveCall(false)
    }
  };

  async function getContact(contactNumber: string) {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL
        }/phone/contacts/search?q=${contactNumber}`,
        getAuthHeaders()
      );
      setCurrentContact(response.data.contacts[0]);
      return response.data;
    } catch (error) {
      showToast("Failed to fetch contact", "error");
    }
  }

  React.useEffect(() => {
    if (activeCall?.theNumber || incomingCall?.parameters?.From) {
      setDisplayNumber(activeCall?.theNumber || incomingCall?.parameters?.From)
    }
  }, [activeCall?.theNumber, incomingCall?.parameters?.From]);

  React.useEffect(() => {
    if (showActiveCall && displayNumber) {
      // Fetch contacts by phone number
      getContact(displayNumber).then(response => {
        if (response?.contacts?.[0]?.tags) {
          setSelectedTags(response.contacts[0].tags);
        }
      });
    }
  }, [showActiveCall, displayNumber]);

  React.useEffect(() => {
    let intervalId: NodeJS.Timeout | undefined;
    if (callStarted) {
      console.log("Call started");
      setOngoingCallDuration(0);
      intervalId = setInterval(() => {
        setOngoingCallDuration((prevDuration) => prevDuration + 1);
      }, 1000);
    } else {
      clearInterval(intervalId);
      setOngoingCallDuration(0);
    }

    return () => {
      setOngoingCallDuration(0);
      clearInterval(intervalId);
      setView("controls");
      setNoteContent("");
      setNoteCategory("");
      setNumberPad("");
      setSelectedTags([]);
    };
  }, [callStarted]);

  if (!showActiveCall) return null;


  return (
    <div
      className="fixed z-50 inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div
        className={` ${view === "dailPad" ? "min-h-[70%]" : ""
          }  bg-white dark:bg-gray-800 rounded-xl w-full max-w-sm relative overflow-hidden`}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-4 pt-3 pb-2 mb-5 mt-2">
          <span className="text-sm text-gray-600 dark:text-gray-300">
            {formatDuration(ongoingCallDuration)}
          </span>
          {callStatus !== 'Call ended' ?
            <span className="text-sm">
              {incomingCall?.parameters?.From ? "Incoming Call" : "Outgoing Call"} <span className="text-xs text-gray-500 dark:text-gray-400"> {callStatus ? `(${callStatus})` : ''} </span>
            </span>
            : ''}
          {callStatus == 'Call ended' ?
            <span className="text-sm text-red-500">
              Call ended
            </span>
            : ''}
          <button
            onClick={() => setShowActiveCall(false)}
            className="hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        {/* Caller Info */}
        <div
          className={` ${view === "dailPad" ? "hidden" : ""
            } flex flex-col items-center text-center gap-1 px-4 pb-6`}
        >
          <div className="w-16 h-16 rounded-full overflow-hidden mb-3 bg-gray-100">
            <img
              src={currentContact?.avatar || "/avatar.png"}
              alt="Caller"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-normal">
              {currentContact
                ? `${currentContact.firstName} ${currentContact.lastName}`
                : displayNumber}
            </span>
          </div>
          <p className="text-gray-500 text-sm dark:text-gray-300">
            {incomingCall?.parameters?.From ? "Incoming call" : "Outgoing call"}
          </p>
        </div>

        {/* Controls View */}
        <div
          className={`transform transition-transform duration-300 ${view === "controls" ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          {/* Primary Controls */}
          <div className="flex justify-center space-x-8 mb-6">
            <button
              className="flex flex-col items-center gap-1"
              onClick={toggleMute}
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${isMuted ? "bg-red-100 dark:bg-red-900" : ""
                  }`}
              >
                <Mic
                  size={20}
                  className={`${isMuted
                    ? "text-red-500"
                    : "text-gray-700 dark:text-gray-300"
                    }`}
                />
              </div>
              <span
                className={`text-xs ${isMuted ? "text-red-500" : "text-gray-600 dark:text-gray-300"
                  }`}
              >
                {isMuted ? "Unmute" : "Mute"}
              </span>
            </button>
            <button
              className="flex flex-col items-center gap-1"
              onClick={() => setView("dailPad")}
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center">
                <Grid size={20} className="text-gray-700 dark:text-gray-300" />
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-300">
                Dial pad
              </span>
            </button>
          </div>

          {/* Secondary Controls */}
          <div className="flex justify-center space-x-8 mb-6">
            <button
              className="flex flex-col items-center rounded-xl border border-gray-200 dark:border-gray-500 gap-1 px-2 pb-2"
              onClick={() => setView("notes")}
              disabled={!callSid}
              title={
                !callSid ? "CallSid not found" : ""
              }
            >
              <div className="w-12 h-12 flex items-center justify-center">
                <StickyNote
                  size={20}
                  className={`${callSid
                    ? "text-gray-700 dark:text-gray-300"
                    : "text-gray-400 dark:text-gray-600"
                    }`}
                />
              </div>
              <span
                className={`text-xs ${callSid
                  ? "text-gray-600 dark:text-gray-300"
                  : "text-gray-400 dark:text-gray-600"
                  }`}
              >
                Note
              </span>
            </button>
            <button
              className="flex flex-col items-center rounded-xl border border-gray-200 dark:border-gray-500 gap-1 px-2 pb-2"
              onClick={() => setView("tags")}
              disabled={!callSid}
              title={
                !callSid ? "CallSid not found" : ""
              }
            >
              <div className="w-12 h-12 flex items-center justify-center">
                <Tags
                  size={20}
                  className={`${callSid
                    ? "text-gray-700 dark:text-gray-300"
                    : "text-gray-400 dark:text-gray-600"
                    }`}
                />
              </div>
              <span
                className={`text-xs ${callSid
                  ? "text-gray-600 dark:text-gray-300"
                  : "text-gray-400 dark:text-gray-600"
                  }`}
              >
                Tags
              </span>
            </button>
          </div>

          {/* Bottom Controls */}
          <div className="flex justify-center space-x-8 mb-6 px-6 pb-6 items-center">
            <button disabled={!activeCall && !incomingCall}
              className="flex flex-col items-center "
              onClick={leaveCall}>
              <div className={`h-14 w-14 rounded-full ${incomingCall || activeCall ? 'bg-red-500' : 'bg-gray-400 '} flex items-center justify-center `}>
                <Phone className="text-white rotate-[135deg]" size={20} />
              </div>
            </button>
          </div>
        </div>

        {/* Dial Pad View */}
        <DialPadView
          view={view}
          setView={setView}
          numberPad={numberPad}
          setNumberPad={setNumberPad}
        />

        {/* Notes View */}
        <NotesView
          view={view}
          setView={setView}
          callSid={callSid}
          noteContent={noteContent}
          setNoteContent={setNoteContent}
          noteCategory={noteCategory}
          setNoteCategory={setNoteCategory}
        />

        {/* Tags View */}
        <TagsView
          view={view}
          setView={setView}
          callSid={callSid}
          selectedTags={selectedTags}
          setSelectedTags={setSelectedTags}
          isDropdownOpen={isDropdownOpen}
          setIsDropdownOpen={setIsDropdownOpen}
          tagOptions={tagOptions}
        />
      </div>
    </div>
  );
};

export default ActiveCallModal;
