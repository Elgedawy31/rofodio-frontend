import { useEffect, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useMeetingRoom } from "../context/MeetingRoomContext";
import { useForm } from "react-hook-form";
import {
  Plus,
  Calendar,
  Presentation,
  Users,
  PlayCircle,
} from "lucide-react";
// import NewMembersDropdown from "../partials/NewMembersDropdown";
import { getLocalTimeZone } from "@internationalized/date";
import MeetingCard from "../partials/meetingRoom/MeetingCard";
import { RootState } from "@/store/Store";
import { CalendarDateTime } from "@internationalized/date";
import {
  Meet,
  UserProfile,
  MergedMeeting
} from "@rofodio/types/meeting";
import showToast from "@rofodio/utils/show-toast";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { TimePickerField } from "@rofodio/ui/timepicker"
import { DatePickerComponent } from "@rofodio/ui/datepicker-rsuite"
import MeetingMembersDropdown from "@rofodio/ui/meeting-members-dropdown";

function MeetingRoom() {
  const { user: signedUser, users } = useSelector(
    (state: RootState) => state.auth
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState("");
  const [showNewMeetingModal, setShowNewMeetingModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [currentMeetingId, setCurrentMeetingId] = useState<string | null>(null);
  const [meetingName, setMeetingName] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [scheduledTime, setScheduledTime] = useState<CalendarDateTime | null>(
    null
  );
  const [isCreatingMeeting, setIsCreatingMeeting] = useState(false);

  const { watch: watchNewMeeting, setValue: setNewMeetingValue }: any = useForm(
    {
      defaultValues: {
        team: [],
      },
    }
  );

  const { watch: watchInvite, setValue: setInviteValue }: any = useForm({
    defaultValues: {
      team: [],
    },
  });

  const {
    allMeetings,
    createMeeting,
    getAllMeetings,
    inviteToMeeting,
    isLoading
  } = useMeetingRoom();

  useEffect(() => {
    getAllMeetings();
  }, [getAllMeetings]);

  const handleCreateMeeting = async () => {
    if (isCreatingMeeting) return;

    try {
      setIsCreatingMeeting(true);
      const selectedTeam = watchNewMeeting("team");
      if (isPrivate && selectedTeam.length === 0) {
        showToast("Please select users to invite", "error");
        return;
      }

      const meetingData = {
        name: meetingName?.trim(),
        isPrivate,
        invitedUsers: selectedTeam,
        startTime: scheduledTime?.toDate(getLocalTimeZone()),
      };

      // Get the meeting data and URL from createMeeting
      const result = await createMeeting(meetingData);

      setShowNewMeetingModal(false);
      setIsPrivate(false);
      setNewMeetingValue("team", []);
      setScheduledTime(null);
      setMeetingName("");
      showToast("Meeting created successfully", "success");
      setShowNewMeetingModal(false)
      // Navigate to the meeting using window.location to ensure a clean state
      if (!meetingData.startTime) {
        window.location.href = result.meetingUrl;
      }
    } catch (error) {
      console.error("Error creating meeting:", error);

    } finally {
      setIsCreatingMeeting(false);
    }
  };

  const handleInviteUsers = async () => {
    try {
      const selectedTeam = watchInvite("team");
      if (selectedTeam.length === 0) {
        showToast("Please select users to invite", "error");
        return;
      }
      await inviteToMeeting(currentMeetingId, selectedTeam);
      setShowInviteModal(false);
      setInviteValue("team", []);
      setCurrentMeetingId(null);
      showToast("Users invited successfully", "success");
    } catch (error) {
      showToast(`Failed to invite employees: ${error}`, "error");
    }
  };

  const openInviteModal = (meetingId: string) => {
    setCurrentMeetingId(meetingId);
    setShowInviteModal(true);
    setIsSettingsOpen("");
  };

  const userOptions = useMemo(() => {
    return users?.filter((u) => u._id !== signedUser?.id) || [];
  }, [users, signedUser]);

  if (!users || !signedUser || isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <main className="grow dark:bg-gray-900 bg-[#FAFAFA]">
        <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-[1500px] mx-auto">
          {/* Page Header */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold dark:text-gray-200">Huddle</h1>
            <button
              onClick={() => setShowNewMeetingModal(true)}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <Plus size={20} />
              New Meeting
            </button>
          </div>

          {/* Active Meetings Section */}
          <div>
            {/* <h2 className="text-lg font-semibold mb-4 dark:text-gray-200 flex items-center gap-2">
              <Presentation size={20} className="text-blue-500" />
              My Meetings
            </h2> */}
            {/* Active Meetings Section */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-4 dark:text-gray-200 flex items-center gap-2">
                <PlayCircle size={20} className="text-green-500" />
                Active Meetings
              </h2>
              {allMeetings?.active?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {allMeetings?.active?.map((meeting: Meet) => (
                    <MeetingCard
                      key={meeting.MeetingId || meeting.id}
                      id={meeting.MeetingId || meeting.id}
                      meeting={meeting}
                      isScheduled={false}
                      isActive={true}
                      openInviteModal={openInviteModal}
                      isSettingsOpen={isSettingsOpen}
                      setIsSettingsOpen={setIsSettingsOpen}
                      showToast={showToast}
                      setCurrentMeetingId={setCurrentMeetingId}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                  <Users size={32} className="mx-auto text-gray-400 mb-3" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-200 mb-1">
                    No Active Meetings
                  </h3>
                  <p className="text-gray-500">
                    Start a new meeting to begin collaborating
                  </p>
                </div>
              )}
            </div>

            {/* Scheduled Meetings Section */}
            <div>
              <h2 className="text-lg font-semibold mb-4 dark:text-gray-200 flex items-center gap-2">
                <Calendar size={20} className="text-blue-500" />
                Scheduled Meetings
              </h2>
              {allMeetings?.scheduled?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {allMeetings?.scheduled?.map((meeting: Meet) => (
                    <MeetingCard
                      key={meeting.MeetingId || meeting.id}
                      id={meeting.MeetingId || meeting.id}
                      meeting={meeting}
                      isScheduled={true}
                      isActive={false}
                      openInviteModal={openInviteModal}
                      isSettingsOpen={isSettingsOpen}
                      setIsSettingsOpen={setIsSettingsOpen}
                      showToast={showToast}
                      setCurrentMeetingId={setCurrentMeetingId}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                  <Calendar
                    size={32}
                    className="mx-auto text-gray-400 mb-3"
                  />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-200 mb-1">
                    No Scheduled Meetings
                  </h3>
                  <p className="text-gray-500">
                    Schedule a meeting to plan future collaborations
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>

      </main>

      {/* New Meeting Modal */}
      {showNewMeetingModal ? (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-[500px] ml-16 max-w-[90vw]">
            <h2 className="text-xl font-semibold mb-4 dark:text-gray-200">
              Create New Meeting
            </h2>

            {/* Meeting Name */}
            <div className="mb-4">
              <label htmlFor="meetingName"></label>
              <input
                type="text"
                onChange={(e) => setMeetingName(e.target.value)}
                onBlur={(e) => setMeetingName(e.target.value.trim())}
                value={meetingName}
                placeholder="Meeting name (optional)"
                className="form-input w-full"
              />
            </div>

            {/* Meeting Type */}
            <div className="mb-4">
              <label className="flex items-center space-x-2 cursor-pointer w-fit">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => {
                    setIsPrivate(e.target.checked);
                    if (!e.target.checked) {
                      setNewMeetingValue("team", []);
                    }
                  }}
                  className="form-checkbox h-5 w-5 text-primary-600 cursor-pointer"
                />
                <span className="text-gray-700 dark:text-gray-300">
                  Make meeting private
                </span>
              </label>
              <p className="text-sm text-gray-500 mt-1">
                {isPrivate
                  ? "Only invited users can join this meeting"
                  : "Anyone with the link can join this meeting"}
              </p>
            </div>

            {/* Schedule Meeting */}
            <div className="mb-4">
              <div className="flex gap-4">
                <DatePickerComponent
                  label="Date"
                  value={scheduledTime?.toDate(getLocalTimeZone()) || null}
                  onChange={(date: Date | null) => {
                    if (date) {
                      setScheduledTime(new CalendarDateTime(
                        date.getFullYear(),
                        date.getMonth() + 1,
                        date.getDate(),
                        scheduledTime?.hour || 0,
                        scheduledTime?.minute || 0
                      ));
                    } else {
                      setScheduledTime(null);
                    }
                  }}
                />
                <TimePickerField
                  label="Time"
                  value={scheduledTime?.toDate(getLocalTimeZone()) || null}
                  onChange={(date: Date | null) => {
                    if (date) {
                      setScheduledTime(new CalendarDateTime(
                        scheduledTime?.year || date.getFullYear(),
                        scheduledTime?.month || date.getMonth() + 1,
                        scheduledTime?.day || date.getDate(),
                        date.getHours(),
                        date.getMinutes()
                      ));
                    } else {
                      setScheduledTime(null);
                    }
                  }}
                />
              </div>
            </div>

            {/* Invite employees (for private meetings) */}
            {isPrivate && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Invite Employees
                </label>
                <MeetingMembersDropdown
                  options={userOptions}
                  selectedMembers={watchNewMeeting("team")}
                  onSelect={(option) => {
                    const currentTeam: any = watchNewMeeting("team");
                    if (currentTeam.includes(option.id)) {
                      setNewMeetingValue(
                        "team",
                        currentTeam.filter((id: string) => id !== option.id)
                      );
                    } else {
                      setNewMeetingValue("team", [...currentTeam, option.id]);
                    }
                  }}
                  onRemove={(index) => {
                    const currentTeam = watchNewMeeting("team");
                    setNewMeetingValue(
                      "team",
                      currentTeam.filter((_: any, i: number) => i !== index)
                    );
                  }}
                  showFilter={false}
                />

              </div>
            )}

            {/* Modal Actions */}
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowNewMeetingModal(false);
                  setIsPrivate(false);
                  setNewMeetingValue("team", []);
                  setScheduledTime(null);
                  setMeetingName("");
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateMeeting}
                disabled={isCreatingMeeting}
                className={`px-4 py-2 text-white rounded shadow-lg transition-all duration-200 ${isCreatingMeeting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-primary-600 hover:bg-primary-700 hover:shadow-xl"
                  }`}
              >
                {isCreatingMeeting ? "Creating..." : "Create Meeting"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Invite employees Modal */}
      {showInviteModal ? (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-[480px] sm:w-[500px] max-w-[90vw]">
            <h2 className="text-xl font-semibold mb-4 dark:text-gray-200">
              Invite employees to Meeting
            </h2>
            <div className="mb-6">
              <MeetingMembersDropdown
                options={userOptions?.filter((user) => {
                  const currentMeeting =
                    allMeetings?.scheduled?.find(
                      (meeting: Meet) => meeting.id === currentMeetingId
                    ) ||
                    allMeetings?.active?.find(
                      (meeting: Meet) => meeting.id === currentMeetingId
                    );
                  const isInvited = currentMeeting?.invitees?.some(
                    (invitee: UserProfile) => invitee._id === user.id
                  );
                  return !isInvited;
                })}
                selectedMembers={watchInvite("team")}
                onSelect={(option: any) => {
                  const currentTeam: any = watchInvite("team");
                  if (currentTeam.includes(option.id)) {
                    setInviteValue(
                      "team",
                      currentTeam.filter((id: string) => id !== option.id)
                    );
                  } else {
                    setInviteValue("team", [...currentTeam, option.id]);
                  }
                }}
                onRemove={(index: number) => {
                  const currentTeam = watchInvite("team");
                  setInviteValue(
                    "team",
                    currentTeam.filter((_: any, i: number) => i !== index)
                  );
                }}
                showFilter={true}
              />


              <div className="mt-2 text-sm text-gray-500">
                {watchInvite("team").length} users selected
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setInviteValue("team", []);
                  setCurrentMeetingId(null);
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              >
                Cancel
              </button>
              <button
                disabled={watchInvite("team").length === 0}
                onClick={handleInviteUsers}
                className={`${watchInvite("team").length === 0
                  ? "opacity-50 cursor-not-allowed"
                  : ""
                  } px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 shadow-lg hover:shadow-xl transition-all duration-200`}
              >
                Invite Employees
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default MeetingRoom;
