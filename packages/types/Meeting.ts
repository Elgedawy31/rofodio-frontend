export interface Meets {
  scheduled: Meet[];
  active: Meet[];
}

export interface Meet {
  id: string;
  name: string;
  isPrivate: boolean;
  invitees: UserProfile[];
  attendees: UserProfile[];
  createdBy: UserProfile;
  startTime?: string; // Only for scheduled meetings (ISO string)
  MeetingId?: string;
  ExternalMeetingId?: string;
  MediaPlacement?: MediaPlacement;
  MediaRegion?: string;
  MeetingArn?: string;
  TenantIds?: string[];
}
export interface MergedMeeting {
  id: string;
  name: string;
  isPrivate: boolean;
  invitees: UserProfile[];
  attendees: UserProfile[];
  createdBy: UserProfile;
  startTime?: string; // Only for scheduled meetings (ISO string)
  MeetingId?: string;
  ExternalMeetingId?: string;
  MediaPlacement?: MediaPlacement;
  MediaRegion?: string;
  MeetingArn?: string;
  TenantIds?: string[];
  isScheduled: boolean;
  isActive: boolean;
}

export interface UserProfile {
  _id: string;
  name: {
    first: string;
    last: string;
  };
  email: string;
  avatar: string | null;
}

export interface MediaPlacement {
  AudioFallbackUrl: string;
  AudioHostUrl: string;
  EventIngestionUrl: string;
  ScreenDataUrl: string;
  ScreenSharingUrl: string;
  ScreenViewingUrl: string;
  SignalingUrl: string;
  TurnControlUrl: string;
}

export interface CreateNewMeet {
  name: string;
  isPrivate: boolean;
  invitedUsers: string[]; // assuming you're passing user IDs
  startTime?: string; // ISO string, optional if not scheduled
  isScheduled?: boolean; // optional with default false
}

export interface Recordings {
  success: boolean;
  recordings: Recording[];
}

export interface Recording {
  meetingId: string;
  recordingUrl: string;
  createdAt: string; // ISO string
  meetingName?: string; // sometimes an empty string or missing
}

export interface SelectedRecording {
  content: string;
  userId?: string;
}
