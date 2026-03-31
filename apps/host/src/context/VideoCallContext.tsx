import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
  MutableRefObject,
} from "react";
import { useSelector } from "react-redux";
import Peer from "peerjs";
import { RootState } from "@/store/Store";
import showToast from "@rofodio/utils/show-toast";

// Define types for the context
interface CallType {
  isReceivingCall?: boolean;
  from?: string;
  name?: string;
  videoStatus?: Record<string, boolean>;
}

interface VideoCallContextType {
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

interface VideoCallProviderProps {
  children: ReactNode;
}

interface User {
  id: string;
  name?: {
    first: string;
    last?: string;
  };
}

// Create context with proper type
const VideoCallContext = createContext<VideoCallContextType | null>(null);

export const useVideoCall = (): VideoCallContextType => {
  const context = useContext(VideoCallContext);
  if (!context) {
    throw new Error("useVideoCall must be used within a VideoCallProvider");
  }
  return context;
};

export const VideoCallProvider: React.FC<VideoCallProviderProps> = ({ children }) => {
  const { user: signedUser } = useSelector((state: RootState) => state.auth) as { user: User };
  const [callAccepted, setCallAccepted] = useState<boolean>(false);
  const [callEnded, setCallEnded] = useState<boolean>(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [call, setCall] = useState<CallType>({});
  const [otherUserId, setOtherUserId] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<Record<string, boolean>>({});
  const [myVideoElement, setMyVideoElement] = useState<HTMLVideoElement | null>(null);
  const [screenShareStream, setScreenShareStream] = useState<MediaStream | null>(null);
  const [isScreenSharing, setIsScreenSharing] = useState<Record<string, boolean>>({});
  const [remoteScreenShareStream, setRemoteScreenShareStream] = useState<MediaStream | null>(null);

  const userVideoRef = useRef<HTMLVideoElement | null>(null);
  const myVideoRef = useCallback(
    (node: HTMLVideoElement | null) => {
      if (node !== null) {
        setMyVideoElement(node);
        if (stream) {
          node.srcObject = stream;
        }
      }
    },
    [stream]
  );

  const peerRef = useRef<Peer | null>(null);
  const connectionRef = useRef<any>(null); // Using any to avoid Peer namespace issues

  const getStream = useCallback(async (): Promise<MediaStream | undefined> => {
    try {
      const currentStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setStream(currentStream);
      return currentStream;
    } catch (error) {
      showToast("Error accessing media devices", "error");
      return undefined;
    }
  }, []);

  // HANDLE CONNECTIONS
  useEffect(() => {
    if (signedUser?.id) {
      const peer = new Peer(signedUser.id);
      peerRef.current = peer;

      peer.on("call", (incomingCall: any) => {
        const metadata = incomingCall.metadata || {};

        if (metadata.type === "screenShare") {
          incomingCall.answer();
          if (metadata.action === "start") {
            incomingCall.on("stream", (remoteStream: MediaStream) => {
              setRemoteScreenShareStream(remoteStream);
              setIsScreenSharing((prev) => ({
                ...prev,
                [incomingCall.peer]: true,
              }));
            });
          } else if (metadata.action === "stop") {
            setRemoteScreenShareStream(null);
            setIsScreenSharing((prev) => ({
              ...prev,
              [incomingCall.peer]: false,
            }));
          }
        } else if (metadata.type === "callAction") {
          if (metadata.action === "reject") {
            // Handle call rejection
            if (connectionRef.current) {
              connectionRef.current.close();
            }
            if (stream) {
              stream.getTracks().forEach((track) => track.stop());
            }
            setCall({});
            setOtherUserId(null);
            setCallAccepted(false);
            setStream(null);
            peer.destroy();
            window.location.reload();
          }
          if (metadata.action === "end") {
            leaveCall();
            setCall({});
            setOtherUserId(null);
            setCallAccepted(false);
            setStream(null);
            peer.destroy();
            window.location.reload();
          }
          if (metadata.action === "accept") {
            setCallAccepted(true);
          }
          if (metadata.action === "toggleVideo") {
            setVideoStatus(metadata.payload);
          }
        } else {
          // Regular call handling
          setCall({
            isReceivingCall: true,
            from: incomingCall.peer,
            name: metadata.name,
            videoStatus: metadata.videoStatus,
          });
          setVideoStatus(metadata.videoStatus || {});
          setIsScreenSharing(metadata.screenSharingStatus || {});
          setOtherUserId(incomingCall.peer);
          connectionRef.current = incomingCall;
        }
      });

      peer.on("disconnected", () => {
        setCall({});
        setOtherUserId(null);
        setCallAccepted(false);
        setStream(null);
        peer.destroy();
      });

      return () => {
        peer.destroy();
      };
    }
  }, [signedUser?.id]);

  const answerCall = useCallback(() => {
    setCallAccepted(true);
    getStream().then((currentStream) => {
      if (currentStream && connectionRef.current) {
        connectionRef.current.answer(currentStream);

        connectionRef.current.on("stream", (remoteStream: MediaStream) => {
          if (userVideoRef?.current) {
            userVideoRef.current.srcObject = remoteStream;
          }
        });

        if (peerRef.current && call.from) {
          peerRef.current.call(call.from, new MediaStream(), {
            metadata: { type: "callAction", action: "accept" },
          });
        }
      }
    });
  }, [getStream, call?.from]);

  const callUser = useCallback(
    (userId: string, type: string) => {
      setOtherUserId(userId);
      const isVideo = type === "video";
      setVideoStatus({ [signedUser?.id]: isVideo, [userId]: isVideo });

      getStream().then((currentStream) => {
        if (currentStream && peerRef.current) {
          setStream(currentStream);

          const call = peerRef.current.call(userId, currentStream, {
            metadata: {
              name: signedUser?.name?.first,
              videoStatus: { [signedUser?.id]: isVideo, [userId]: isVideo },
              screenSharingStatus: {
                [signedUser?.id]: false,
                [userId]: false,
              },
            },
          });

          call.on("stream", (remoteStream: MediaStream) => {
            if (userVideoRef?.current) {
              userVideoRef.current.srcObject = remoteStream;
            }
          });

          call.on("close", () => {
            leaveCall();
          });

          connectionRef.current = call;
        }
      });
    },
    [signedUser, getStream]
  );

  const leaveCall = useCallback(() => {
    if (otherUserId && peerRef.current) {
      peerRef.current.call(otherUserId, new MediaStream(), {
        metadata: { type: "callAction", action: "end" },
      });
    }
    // if (connectionRef.current) {
    //   connectionRef.current.close();
    // }

    setCallEnded(true);
    setOtherUserId(null);

    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    if (screenShareStream) {
      screenShareStream.getTracks().forEach((track) => track.stop());
    }
    setStream(null);
    setScreenShareStream(null);
    setIsScreenSharing({});
    setVideoStatus({});
    if (myVideoElement) {
      myVideoElement.srcObject = null;
    }
    if (userVideoRef?.current) {
      userVideoRef.current.srcObject = null;
    }

    // peerRef?.current.destroy();
    window.location.reload();
  }, [stream, screenShareStream, otherUserId]);

  const rejectCall = useCallback(() => {
    if (peerRef.current && call?.from) {
      peerRef.current.call(call.from, new MediaStream(), {
        metadata: { type: "callAction", action: "reject" },
      });
    }

    // Close the connection if it exists
    if (connectionRef.current) {
      connectionRef.current.close();
    }

    // Clear the call state
    setCall({});
    setOtherUserId(null);

    // If there's any stream, stop it
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    setStream(null);

    // Reset video elements
    if (myVideoElement) {
      myVideoElement.srcObject = null;
    }
    if (userVideoRef?.current) {
      userVideoRef.current.srcObject = null;
    }
  }, [call, stream]);

  const toggleMyvideo = useCallback(() => {
    if (!signedUser?.id || !stream) return;

    const newStatus = !videoStatus[signedUser.id];

    if (otherUserId && peerRef.current) {
      peerRef.current.call(otherUserId, stream, {
        metadata: {
          type: "callAction",
          action: "toggleVideo",
          payload: {
            [signedUser.id]: newStatus,
            [otherUserId]: videoStatus[otherUserId] || false,
          },
        },
      });
    }
    setVideoStatus((prevStatus) => ({
      ...prevStatus,
      [signedUser.id]: newStatus,
    }));

    const videoTracks = stream.getVideoTracks();
    if (videoTracks.length > 0) {
      videoTracks[0].enabled = newStatus;
    }
  }, [signedUser, videoStatus, stream, otherUserId]);

  const startScreenShare = useCallback(async (): Promise<void> => {
    if (!signedUser?.id) return;

    if (isScreenSharing[signedUser.id]) {
      stopScreenShare();
    } else {
      try {
        const newStream = await navigator.mediaDevices.getDisplayMedia({});
        setScreenShareStream(newStream);
        setIsScreenSharing((prev) => ({ ...prev, [signedUser.id]: true }));

        if (otherUserId && peerRef.current) {
          peerRef.current.call(otherUserId, newStream, {
            metadata: { type: "screenShare", action: "start" },
          });
        }

        const videoTracks = newStream.getVideoTracks();
        if (videoTracks.length > 0) {
          videoTracks[0].onended = () => {
            stopScreenShare();
          };
        }
      } catch (error) {
        showToast("Error starting screen share", "error");
      }
    }
  }, [signedUser, isScreenSharing, otherUserId]);

  const stopScreenShare = useCallback((): void => {
    if (!signedUser?.id) return;

    if (screenShareStream) {
      screenShareStream.getTracks().forEach((track) => track.stop());
    }

    if (otherUserId && peerRef.current) {
      peerRef.current.call(otherUserId, new MediaStream(), {
        metadata: { type: "screenShare", action: "stop" },
      });
    }

    setScreenShareStream(null);
    setIsScreenSharing((prev) => ({ ...prev, [signedUser.id]: false }));
  }, [signedUser, otherUserId, screenShareStream]);

  const callSound = new Audio("/callSound.mp3");
  callSound.loop = true;

  useEffect(() => {
    if (call?.isReceivingCall && !callAccepted) {
      callSound.play().catch((err) => console.log("Error playing sound:", err));
    } else {
      callSound.pause();
      callSound.currentTime = 0;
    }

    return () => {
      callSound.pause();
      callSound.currentTime = 0;
    };
  }, [call, callAccepted]);

  // Create the context value with explicit type
  const contextValue: VideoCallContextType = {
    call,
    callAccepted,
    myVideoRef,
    userVideoRef,
    stream,
    callEnded,
    callUser,
    rejectCall,
    leaveCall,
    answerCall,
    videoStatus,
    toggleMyvideo,
    otherUserId,
    screenShareStream,
    isScreenSharing,
    startScreenShare,
    stopScreenShare,
    remoteScreenShareStream,
  };

  return (
    <VideoCallContext.Provider value={contextValue}>
      {children}
    </VideoCallContext.Provider>
  );
};
