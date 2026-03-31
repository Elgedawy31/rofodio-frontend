import { useVideoCall } from "../../context/VideoCallContext";
import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import {
  PhoneOff,
  Headset,
  Maximize2,
  Minimize2,
  VideoOff,
  Video,
  ScreenShareOff,
  ScreenShare,
} from "lucide-react";
import { RootState } from "../../store/Store";
import { User } from "@rofodio/types/auth";

export default function VideoCall() {
  const {
    call,
    callAccepted,
    myVideoRef,
    userVideoRef,
    stream,
    leaveCall,
    callEnded,
    answerCall,
    videoStatus,
    toggleMyvideo,
    otherUserId,
    screenShareStream,
    remoteScreenShareStream,
    isScreenSharing,
    startScreenShare,
    rejectCall,
  } = useVideoCall();

  const { user: signedUser, users } = useSelector(
    (state: RootState) => state.auth
  );
  const { activeChat } = useSelector((state: RootState) => state.chats);
  const [icomingUserCallData, setIcomingUserCallData] = useState<User | null>(
    null
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const localScreenShareRef = useRef<HTMLVideoElement>(null);
  const remoteScreenShareRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  useEffect(() => {
    if (localScreenShareRef.current && screenShareStream) {
      localScreenShareRef.current.srcObject = screenShareStream;
    }
  }, [screenShareStream]);

  useEffect(() => {
    if (remoteScreenShareRef.current && remoteScreenShareStream) {
      remoteScreenShareRef.current.srcObject = remoteScreenShareStream;
    }
  }, [remoteScreenShareStream]);

  // Define a type that can handle both callback refs and object refs
  type VideoRef =
    | React.RefObject<HTMLVideoElement>
    | React.MutableRefObject<HTMLVideoElement | null>
    | ((node: HTMLVideoElement | null) => void);

  const renderVideo = (
    ref: VideoRef,
    status: boolean,
    userId: string | null,
    name: string
  ) => (
    <div
      className={`relative ${!isFullscreen ? "w-[280px] mb-1" : ""} ${isFullscreen && !screenShareStream && !remoteScreenShareStream
        ? "min-w-[40%] md:min-w-[50%] lg:min-w-[70%] xl:min-w-[80%]"
        : ""
        }
    ${isFullscreen && (screenShareStream || remoteScreenShareStream)
          ? "w-[280px]"
          : ""
        }
    `}
    >
      <h6 className="capitalize absolute top-0 left-0 bg-gray-700 dark:bg-black bg-opacity-70 dark:bg-opacity-50 text-white p-1 z-10">
        {name}
      </h6>

      <video
        playsInline
        ref={ref}
        autoPlay
        muted={userId === signedUser?.id}
        className={` ${status ? "" : "absolute top-[-9999] invisible"
          } w-full rounded border border-gray-300 dark:border-gray-500`}
      />

      <div
        className={` ${status ? "absolute top-[-9999] invisible" : ""} ${isFullscreen
          ? "min-h-[240px] min-w-[30%] "
          : "min-h-[210px] min-w-[210px]"
          }  w-full h-full  flex justify-center items-center bg-gray-300 dark:bg-gray-700 rounded`}
      >
        <Headset
          size={90}
          className={`${isFullscreen &&
            !screenShareStream &&
            !remoteScreenShareStream &&
            " "
            } text-gray-500 dark:text-gray-300`}
        />
      </div>
    </div>
  );

  // ====================DRAGGING LOGIC===========================
  const [position, setPosition] = useState({
    x: window.innerWidth / 2, // right 1% (subtracting the width of the video container)
    y: window.innerHeight * 0.2, // top 20%
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && containerRef.current) {
      // Get current container dimensions
      const containerWidth = containerRef.current.offsetWidth;
      const containerHeight = containerRef.current.offsetHeight;

      // Calculate new position
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;

      // Add padding to ensure buttons remain visible
      const padding = -20;

      // Constrain x position to prevent going off screen
      const boundedX = Math.max(
        -padding,
        Math.min(newX, window.innerWidth - containerWidth + padding)
      );

      // Constrain y position to prevent going off screen
      const boundedY = Math.max(
        -padding,
        Math.min(newY, window.innerHeight - containerHeight + padding)
      );

      setPosition({
        x: boundedX,
        y: boundedY,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };
  // ============================================================

  useEffect(() => {
    setIcomingUserCallData(
      Array.isArray(users)
        ? users?.find((user) => user.id == call?.from) ?? null
        : null
    );
  }, [call]);

  // ============================================================

  return (
    <div
      className={`flex flex-col justify-center z-50 ${isFullscreen ? "fixed inset-0" : "max-w-[90vw]"
        }`}
      style={{
        position: isFullscreen ? "fixed" : "absolute",
        cursor: isDragging ? "grabbing" : !isDragging ? "grab" : "default",
        userSelect: "none",
        left: isFullscreen ? 0 : `${position.x}px`,
        top: isFullscreen ? 0 : `${position.y}px`,
        transform: isFullscreen ? "none" : "",
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {stream ? (
        <div
          ref={containerRef}
          className={`relative bg-gray-100 dark:bg-[#1f2937cc] border-gray-300 dark:border-gray-600 shadow-lg rounded-lg border-2 overflow-hidden transition-all duration-300 ease-in-out
        ${isFullscreen ? "w-full h-full" : "w-fit m-2 mb-0"}`}
        >
          <button
            className="z-[9999] shadow-md shadow-gray-400 dark:shadow-black absolute top-[0.3rem] right-2 bg-gray-200 dark:bg-white text-gray-800 p-1.5 rounded-full opacity-70 hover:opacity-100 transition-opacity"
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>

          <div
            className={`flex ${isFullscreen ? "h-full " : ""}  ${(isFullscreen && screenShareStream) || remoteScreenShareStream
              ? ""
              : "flex-wrap"
              }  justify-center items-center gap-2 p-1`}
          >
            {screenShareStream && (
              <div
                className={`relative ${isFullscreen ? "w-2/3" : "w-[280px]"} ${(isFullscreen && screenShareStream) || remoteScreenShareStream
                  ? "w-3/4"
                  : ""
                  }`}
              >
                <h6 className="absolute top-0 left-0 bg-gray-700 dark:bg-black bg-opacity-70 dark:bg-opacity-50 text-white p-1 z-10">
                  Your Screen
                </h6>
                <video
                  playsInline
                  ref={localScreenShareRef}
                  autoPlay
                  muted
                  className="w-full rounded border border-gray-300 dark:border-gray-500 "
                />
              </div>
            )}

            {remoteScreenShareStream && (
              <div
                className={`relative ${isFullscreen ? "w-2/3" : "w-[280px]"} ${(isFullscreen && screenShareStream) || remoteScreenShareStream
                  ? "w-3/4"
                  : ""
                  }`}
              >
                <h6 className="capitalize absolute top-0 left-0 bg-gray-700 dark:bg-black bg-opacity-70 dark:bg-opacity-50 text-white p-1 z-10">
                  {call.name || activeChat?.name}'s Screen
                </h6>
                <video
                  playsInline
                  ref={remoteScreenShareRef}
                  autoPlay
                  className="w-full rounded border border-gray-300 dark:border-gray-500"
                />
              </div>
            )}

            <div
              className={`${isFullscreen && (screenShareStream || remoteScreenShareStream)
                ? "flex flex-col gap-2"
                : ""
                } 
          ${!isFullscreen && (screenShareStream || remoteScreenShareStream)
                  ? ""
                  : "flex   gap-2"
                }
          ${isFullscreen && !screenShareStream && !remoteScreenShareStream
                  ? "flex gap-2 justify-center"
                  : "flex-col gap-2"
                }
          `}
            >
              {renderVideo(
                myVideoRef,
                videoStatus[signedUser?.id || ""] || false,
                signedUser?.id || "",
                "You"
              )}
              {renderVideo(
                userVideoRef,
                videoStatus[otherUserId || ""] || false,
                otherUserId,
                call.name || activeChat?.name || ""
              )}
            </div>
          </div>

          {stream && !callAccepted && (
            <button
              className={` absolute bottom-3 left-[30%] mx-auto  w-fit z-[9999] font-semibold bg-red-500 text-white text-sm py-2 px-4 rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 flex items-center justify-center `}
              onClick={leaveCall}
              type="button"
            >
              <PhoneOff className="font-semibold mr-2" size={18} /> Cancel
            </button>
          )}
          {/* Call Control Buttons */}
          {stream && callAccepted && !callEnded && (
            <div className="flex gap-2 absolute bottom-2 left-1/2 transform -translate-x-1/2">
              <button
                className="font-semibold bg-red-500 text-white text-sm py-2 px-4 rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 flex items-center justify-center z-10"
                onClick={leaveCall}
                type="button"
              >
                <PhoneOff className="font-semibold" size={18} />
              </button>
              <button
                className="font-semibold bg-gray-600 text-white text-sm py-2 px-4 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-50 flex items-center justify-center z-10"
                onClick={toggleMyvideo}
                type="button"
              >
                {videoStatus[signedUser?.id || ""] ? (
                  <Video className="font-semibold" size={18} />
                ) : (
                  <VideoOff className="font-semibold" size={18} />
                )}
              </button>
              <button
                className={`font-semibold ${isScreenSharing[signedUser?.id || ""]
                  ? "bg-green-700 hover:bg-red-600"
                  : "bg-gray-600 hover:bg-gray-700"
                  } text-white text-sm py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-50 flex items-center justify-center z-10`}
                onClick={startScreenShare}
                type="button"
              >
                {isScreenSharing[signedUser?.id || ""] ? (
                  <ScreenShareOff className="font-semibold" size={18} />
                ) : (
                  <ScreenShare className="font-semibold" size={18} />
                )}
              </button>
            </div>
          )}
        </div>
      ) : null}

      {/* Answer call Notification and button */}
      {call?.isReceivingCall && !callAccepted && (
        <>
          <div
            className="cursor-default bg-gray-500 dark:bg-black bg-opacity-30 dark:bg-opacity-40 z-40 fixed inset-0"
            onClick={rejectCall}
          ></div>
          <div className="cursor-default flex flex-col gap-2 w-[70%] md:w-[40%] lg:w-[25%] justify-around items-center z-50 fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-100 dark:bg-[#1f2937] border border-gray-300 dark:border-gray-600 p-6 rounded-3xl">
            <div className="flex flex-col  items-center mb-2 capitalize">
              {icomingUserCallData?.avatar ? (
                <img
                  src={icomingUserCallData?.avatar}
                  className="w-32 h-32  rounded-full"
                />
              ) : (
                <div className="w-32 h-32 capitalize rounded-full border-2 border-gray-300 dark:border-white shadow-gray-400 dark:shadow-gray-800 shadow-md flex items-center justify-center bg-primary-500 text-white text-5xl">
                  {icomingUserCallData?.name?.first[0]}
                  {icomingUserCallData?.name?.last[0]}
                </div>
              )}
              <span className="text-gray-800 dark:text-white text-2xl font-semibold mr-1 my-2">
                {" "}
                {call.name}
              </span>
              <span className="text-gray-700 dark:text-gray-200">
                Incoming {call.videoStatus && otherUserId && call.videoStatus[otherUserId] ? " video " : " audio "}{" "}
                call
              </span>
            </div>
            <div className="flex gap-6">
              <button
                className="flex gap-2 w-12 h-12 items-center justify-center bg-green-500 hover:bg-green-600 text-white text-sm font-bold py-2 px-2 ml-2 rounded-full focus:outline-none focus:shadow-outline"
                onClick={answerCall}
              >
                <Headset className="font-semibold" size={22} />
              </button>
              <button
                className="flex gap-2 w-12 h-12 items-center justify-center bg-red-500 hover:bg-red-600 text-white text-sm font-bold py-2 px-2 ml-2 rounded-full focus:outline-none focus:shadow-outline"
                onClick={rejectCall}
              >
                <PhoneOff className="font-semibold" size={22} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
