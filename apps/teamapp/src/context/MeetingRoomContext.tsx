import {
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { getAuthHeaders } from "@rofodio/utils/utils";
import { CreateNewMeet, Meets } from "@rofodio/types/meeting";
import showToast from "@rofodio/utils/show-toast";
import { useSelector } from "react-redux";
import { RootState } from "@/store/Store";

const MeetingRoomContext = createContext<any>(null);

export function MeetingRoomProvider({ children }: any) {
  const [allMeetings, setAllMeetings] = useState<Meets | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { user: signedUser } = useSelector(
    (state: RootState) => state.auth
  );
  const isMeetingScheduled = (startTime: string) => {
    const now = new Date();
    const meetingTime = new Date(startTime);
    return now < meetingTime;
  };

  const getAllMeetings = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/meet/`,
        getAuthHeaders()
      );
      setAllMeetings(response.data);
      return response.data;
    } catch (error) {
      showToast(`Error fetching meetings:${error}`, "error");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createMeeting = async (meetingData: CreateNewMeet) => {
    try {
      // Ensure meeting name is properly trimmed and has no spaces
      const cleanName = (meetingData.name || "").trim().replace(/\s+/g, "-");

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/meet/`,
        {
          name: cleanName,
          isPrivate: meetingData.isPrivate,
          invitedUsers: meetingData.invitedUsers,
          startTime: meetingData.startTime,
          isScheduled: isMeetingScheduled(meetingData.startTime || ''),
          workspaceId:signedUser?.workspace
        },
        getAuthHeaders()
      );
      await getAllMeetings();

      // Return meeting data and URL instead of opening a new window
      return {
        meeting: response.data,
        meetingUrl: `/teamApp/meeting/${cleanName || "untitled"}?meetID=${response.data._id}`,
      };
    } catch (error) {
      showToast(`${error}`, "error");
      console.error(`Error creating meeting: ${error}`, error);
      throw error;
    }
  };

  const inviteToMeeting = async (meetingId: string, userIds: string[]) => {
    try {
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/meet/invite`,
        {
          id: meetingId,
          userIds: userIds.map((id) => id.toString()),
        },
        getAuthHeaders()
      );
      await getAllMeetings();
    } catch (error) {
      showToast(`Error inviting users: ${error}`, "error");
      throw error;
    }
  };

  async function deleteMeeting(meetingId: string) {
    const token = Cookies.get("token");
    try {
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/meet/`, {
        data: { id: meetingId },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      getAllMeetings();
    } catch (error) {
      showToast(`Error deleting meeting: ${error}`, "error");
    }
  }


  const value = {
    allMeetings,
    createMeeting,
    getAllMeetings,
    deleteMeeting,
    inviteToMeeting,
    isLoading
  };

  return (
    <MeetingRoomContext.Provider value={value}>
      {children}
    </MeetingRoomContext.Provider>
  );
}

export function useMeetingRoom() {
  const context = useContext(MeetingRoomContext);
  if (!context) {
    throw new Error("useMeetingRoom must be used within a MeetingRoomProvider");
  }
  return context;
}
