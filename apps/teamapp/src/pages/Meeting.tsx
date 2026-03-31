import React, { useEffect, useRef, useState } from "react";
import { useLocation, useParams, useNavigate, useSearchParams } from "react-router-dom";
import JitsiMeet from "../partials/meetingRoom/JitsiMeet";
import { useSelector } from "react-redux";
import { useMeetingRoom } from "../context/MeetingRoomContext";
import { RootState } from "@/store/Store";
import { Meet } from "@rofodio/types/meeting";
import showToast from "@rofodio/utils/show-toast";

// Extend the Window interface to include meetingLock
declare global {
  interface Window {
    meetingLock?: {
      isLocked: boolean;
      lockId: string | null;
      lockTime: number | null;
      acquire: (id: string) => boolean;
      release: (id: string) => boolean;
      isOwner: (id: string) => boolean;
    };
  }
}

// Create a global lock for meeting instances
// This is a more robust approach than just counting instances
if (typeof window !== "undefined") {

  if (!window.meetingLock) {

    window.meetingLock = {
      isLocked: false,
      lockId: null,
      lockTime: null,

      // Acquire the lock
      acquire(id: string) {
        // If lock is already held by this instance, extend it
        if (this.lockId === id) {
          this.lockTime = Date.now();
          return true;
        }

        // If lock is held by another instance and not expired
        if (this.isLocked && this.lockId !== id) {
          // Check if lock has expired (5 seconds timeout)
          const lockAge = this.lockTime ? Date.now() - this.lockTime : Infinity;
          if (lockAge < 5000) {
            return false;
          }
          // Lock has expired, we can take it
          console.warn(`Meeting lock expired after ${lockAge}ms, taking over`);
        }

        // Acquire the lock
        this.isLocked = true;
        this.lockId = id;
        this.lockTime = Date.now();
        return true;
      },

      // Release the lock
      release(id: string) {
        // Only release if we own the lock
        if (this.lockId === id) {
          this.isLocked = false;
          this.lockId = null;
          return true;
        }
        return false;
      },

      // Check if we own the lock
      isOwner(id: string) {
        return this.isLocked && this.lockId === id;
      },
    };
  }
}

// Force cleanup any existing meetings on page load

if (typeof window !== "undefined" && window.meetingLock) {

  window.meetingLock.isLocked = false;

  window.meetingLock.lockId = null;
}

const Meeting = () => {
  const { state } = useLocation();
  const { name: urlRoomName } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { getAllMeetings, deleteMeeting } = useMeetingRoom();
  const instanceId = useRef(
    `meeting-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  );
  const [hasLock, setHasLock] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [isMeetingValid, setIsMeetingValid] = useState(false);
  const [searchParams] = useSearchParams();
  const meetID = searchParams.get("meetID");
  // Clean the room name - ensure all spaces are removed and replaced with hyphens
  const cleanRoomName = ((state?.roomName || urlRoomName || "").trim()).replace(
    /\s+/g,
    "-"
  );

  // Validate that the meeting exists in the database
  useEffect(() => {
    const validateMeeting = async () => {
      if (!cleanRoomName) {
        setIsValidating(false);
        return;
      }

      try {
        // First try to get all meetings to check if this meeting exists
        const meetings = await getAllMeetings();

        // Check if the meeting exists in active or scheduled meetings
        const meetingExists =
          (meetings?.active &&
            meetings.active.some(
              (m: Meet) =>
                m.name === cleanRoomName ||
                m.id === meetID ||
                m.MeetingId === cleanRoomName
            )) ||
          (meetings?.scheduled &&
            meetings.scheduled.some(
              (m: Meet) =>
                m.name === cleanRoomName ||
                m.id === meetID ||
                m.MeetingId === cleanRoomName
            ));

        if (meetingExists) {
          console.log(`Meeting "${cleanRoomName}" exists, proceeding`);
          setIsMeetingValid(true);
        } else {
          console.warn(
            `Meeting "${cleanRoomName}" does not exist, redirecting to meeting room`
          );
          setIsRedirecting(true);
          navigate("/teamApp/meetingRoom");
        }
      } catch (error) {
        showToast("Error validating meeting", "error");
        setIsRedirecting(true);
        navigate("/teamApp/meetingRoom");
      } finally {
        setIsValidating(false);
      }
    };

    validateMeeting();
  }, [cleanRoomName, navigate, getAllMeetings]);

  // Prevent multiple instances and handle cleanup
  useEffect(() => {
    // Only proceed if the meeting is valid and we're not still validating
    if (isValidating || !isMeetingValid) {
      return;
    }

    console.log(`Meeting instance ${instanceId.current} mounting`);

    // Try to acquire the lock

    const lockAcquired = window.meetingLock?.acquire(instanceId.current) ?? false;
    console.log(
      `Lock acquisition ${lockAcquired ? "successful" : "failed"} for ${instanceId.current
      }`
    );

    if (!lockAcquired) {
      console.warn(
        `Another meeting instance already exists, redirecting to meeting room`
      );
      setIsRedirecting(true);
      navigate("/teamApp/meetingRoom");
      return;
    }

    setHasLock(true);

    // Set up a heartbeat to keep the lock alive
    const heartbeatInterval = setInterval(() => {

      if (window.meetingLock?.isOwner(instanceId.current)) {

        window.meetingLock?.acquire(instanceId.current); // Refresh the lock
      } else {
        // We lost the lock somehow
        console.warn(`Lost the meeting lock, redirecting to meeting room`);
        clearInterval(heartbeatInterval);
        setIsRedirecting(true);
        navigate("/teamApp/meetingRoom");
      }
    }, 1000);

    // Cleanup when component unmounts
    return () => {
      console.log(`Meeting instance ${instanceId.current} unmounting`);
      clearInterval(heartbeatInterval);

      window.meetingLock?.release(instanceId.current);
      setHasLock(false);
    };
  }, [navigate, isValidating, isMeetingValid]);

  // Redirect if no room name
  useEffect(() => {
    if (!cleanRoomName && !isRedirecting) {
      console.warn("No room name provided, redirecting to meeting room");
      setIsRedirecting(true);
      navigate("/teamApp/meetingRoom");
    }
  }, [cleanRoomName, navigate, isRedirecting]);

  // Show loading state while validating
  if (isValidating) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        Validating meeting...
      </div>
    );
  }

  // Don't render anything if we're redirecting, don't have the lock, or the meeting is invalid
  if (isRedirecting || !hasLock || !isMeetingValid || !cleanRoomName) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        Redirecting...
      </div>
    );
  }

  return (
    <div className="h-screen w-screen dark:bg-gray-900">
      <JitsiMeet
        domain={"meet.devglobal.io"}
        roomName={cleanRoomName}
        userDisplayName={`${user?.name?.first} ${user?.name?.last}`}
        userEmail={user?.email}
        onMeetingEnd={() => {

          if (meetID) {
            deleteMeeting(meetID);
          }
          setIsRedirecting(true);
          navigate("/teamApp/meetingRoom");
        }}
      />
    </div>
  );
};

export default Meeting;