// remote-app/src/@types/videoCall.d.ts
declare module "host/videoCall-context" {
  import type { ReactNode, MutableRefObject } from "react";

  // Define types for the context
  export interface CallType {
    isReceivingCall?: boolean;
    from?: string;
    name?: string;
    videoStatus?: Record<string, boolean>;
  }

  export interface VideoCallContextType {
    call: CallType;
    callAccepted: boolean;
    myVideoRef: (node: HTMLVideoElement | null) => void;
    userVideoRef: MutableRefObject<HTMLVideoElement | null>;
    stream: MediaStream | null;
    callEnded: boolean;
    callUser: (userId: string, type: string) => void;
    rejectCall: () => void;
    leaveCall: () => void;
    answerCall: () => void;
    videoStatus: Record<string, boolean>;
    toggleMyvideo: () => void;
    otherUserId: string | null;
    screenShareStream: MediaStream | null;
    isScreenSharing: Record<string, boolean>;
    startScreenShare: () => Promise<void>;
    stopScreenShare: () => void;
    remoteScreenShareStream: MediaStream | null;
  }

  export interface VideoCallProviderProps {
    children: ReactNode;
  }

  export const VideoCallProvider: React.FC<VideoCallProviderProps>;
  export const useVideoCall: () => VideoCallContextType;
}
