import React, { useState, useEffect } from "react";
import { Phone, Mic, Volume2 } from "lucide-react";
import { UseCall } from '@/context/CallContext';


interface MouseEvent {
  clientX: number;
  clientY: number;
}

export default function ActiveCallWidget() {

  const {
    leaveCall,
    incomingCall,
    activeCall,
    inputVolume,
    outputVolume,
    setShowActiveCall,
    showActiveCall,
    isMuted,
    toggleMute,
    setShowIncomingCall,
    showIncomingCall,
    callStarted
  } = UseCall()


  const [position, setPosition] = useState({
    x: window.innerWidth - 320,
    y: 20,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const widgetRef = React.useRef<HTMLDivElement>(null);

  // Handle dragging
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>): void => {
    if ((e.target as HTMLElement).closest("button")) return; // Don't start drag if clicking buttons
    setIsDragging(true);
    const fallbackRect: DOMRect = {
      left: 0,
      top: 0,
      bottom: 0,
      right: 0,
      width: 0,
      height: 0,
      x: 0,
      y: 0,
      toJSON: () => { }
    };
    const rect = widgetRef?.current?.getBoundingClientRect() || fallbackRect;
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseMove = (e: MouseEvent): void => {
    if (!isDragging) return;

    const newX = Math.max(
      0,
      Math.min(window.innerWidth - 300, e.clientX - dragOffset.x)
    );
    const newY = Math.max(
      0,
      Math.min(window.innerHeight - 100, e.clientY - dragOffset.y)
    );

    setPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  if ((!activeCall && !incomingCall) || showActiveCall || showIncomingCall) return null;

  // Get the phone number from the call
  const phoneNumber =
    activeCall?.theNumber ||
    incomingCall?.parameters?.From ||
    activeCall?.parameters?.From ||
    activeCall?.customParameters?.get('To') ||
    activeCall?.customParameters?.get('From') ||
    "Unknown";

  // activeCall?.customParameters?.To ||
  // activeCall?.customParameters?.From ||

  function handleOpenDetail() {
    if (callStarted) {
      setShowActiveCall(true)
    } else {
      setShowIncomingCall(true)
    }

  }
  return (
    <div
      ref={widgetRef}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
        cursor: isDragging ? "grabbing" : "grab",
      }}
      className="fixed top-0 left-0 w-[300px] bg-white dark:bg-gray-800 rounded-lg shadow-lg z-50 select-none border dark:border-gray-500 border-gray-400"
      onMouseDown={handleMouseDown}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center">
              <Phone className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900 dark:text-white">
                Active Call
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {phoneNumber}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Audio Indicators */}
      <div className="p-4 flex items-center justify-around">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <button onClick={toggleMute}>
              <Mic
                className={`w-5 h-5 ${isMuted
                  ? "text-red-500"
                  : inputVolume > 0
                    ? "text-green-500"
                    : "text-gray-400"
                  }`}
              />
            </button>
            <div className="h-4 w-24 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all duration-150 rounded-full"
                style={{
                  width: `${Math.min(100, inputVolume * 100)}%`,
                  minWidth: inputVolume > 0 ? "10%" : "0%",
                }}
              />
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Input</div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <Volume2
              className={`w-5 h-5 ${outputVolume > 0 ? "text-green-500" : "text-gray-400"
                }`}
            />
            <div className="h-4 w-24 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all duration-150 rounded-full"
                style={{
                  width: `${Math.min(100, outputVolume * 100)}%`,
                  minWidth: outputVolume > 0 ? "10%" : "0%",
                }}
              />
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Output</div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex gap-2">
        <button
          onClick={handleOpenDetail}
          className="flex-1 py-2 px-4 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <span className="text-sm">Open Details</span>
        </button>
        <button
          onClick={leaveCall}
          className="flex-1 py-2 px-4 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <Phone className="w-4 h-4" />
          <span className="text-sm">End Call</span>
        </button>
      </div>
    </div>
  );
}
