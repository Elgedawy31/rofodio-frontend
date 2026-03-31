// DUMMY FILE FOR CALL CONTEXT
import React, { createContext, useState, useEffect } from "react";
import { Device, Call } from "@twilio/voice-sdk";
import Cookies from "js-cookie";
import axios from "axios";
import showToast from "@rofodio/utils/show-toast";

import { getAuthHeaders } from "@rofodio/utils/utils";

// Define global window property for Twilio device
declare global {
  interface Window {
    __ROFODIO_DEVICE__?: Device;
    __ROFODIO_DEVICE_INITIALIZED__?: boolean;
  }
}

// Constants for localStorage
const TWILIO_STORAGE_KEY = "__ROFODIO_TWILIO_DATA__";

// Create a shared context
const CallContext = createContext<any>(null);



export const UseCall = () => {
  const context = React.useContext(CallContext);
  if (!context) {
    throw new Error("useCall must be used within a CallProvider");
  }
  return context;
};

export const CallProvider = ({ children }: any) => {
  const token = Cookies.get("token");
  const [isNewCallModalOpen, setIsNewCallModalOpen] = useState(false);

  const [device, setDevice] = useState<Device | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [twilioData, setTwilioData] = useState<any>(null);
  const [incomingCall, setIncomingCall] = useState<Call | null>(null);
  const [activeCall, setActiveCall] = useState<any>(null);
  const [callStatus, setCallStatus] = useState("");
  const [inputVolume, setInputVolume] = useState(0);
  const [outputVolume, setOutputVolume] = useState(0);
  const [showIncomingCall, setShowIncomingCall] = useState(false);
  const [showActiveCall, setShowActiveCall] = useState(false);
  const [callStarted, setCallStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const toggleMute = () => {
    if (incomingCall) {
      incomingCall.mute(!isMuted);
      setIsMuted((prev) => !prev);
    }
    if (activeCall) {
      activeCall.mute(!isMuted);
      setIsMuted((prev) => !prev);
    }
  };

  const getStream = async () => {
    if (stream) return stream;
    try {
      const currentStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      setStream(currentStream);
      await updateAudioDevices();
      return currentStream;
    } catch (error) {
      showToast("Error: Please grant microphone permission", "error");
      setCallStatus("Error: Please grant microphone permission");
    }
  };

  const updateAudioDevices = async () => {
    try {
      if (!device?.audio) return;

      const speakers = [];
      const ringtones = [];

      device.audio.availableOutputDevices.forEach((device, id) => {
        speakers.push({ id, label: device.label });
        ringtones.push({ id, label: device.label });
      });
    } catch (error) {
      showToast(
        "Error: Failed to update audio devices. Please try again.", "error");
      setCallStatus("Error: Failed to update audio devices");
    }
  };

  async function generateTwilioToken(token: string) {
    if (!token) return null;

    // Check localStorage first
    const storedData = localStorage.getItem(TWILIO_STORAGE_KEY);
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData);
        // Check if token is still valid (not expired)
        // Twilio tokens typically expire after 1 hour
        const tokenData = JSON.parse(atob(parsedData.token));
        const expirationTime = tokenData.exp * 1000; // Convert to milliseconds

        if (expirationTime > Date.now()) {
          // Token is still valid
          setTwilioData(parsedData);
          return parsedData;
        }
      } catch (error) {
        console.log("Error parsing stored Twilio data:", error);
        // Continue to fetch new token if parsing fails
      }
    }

    // If no valid token in localStorage or twilioData, fetch a new one
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/phone/token`,
        getAuthHeaders()
      );

      // Store the new token in localStorage
      localStorage.setItem(TWILIO_STORAGE_KEY, JSON.stringify(response.data));

      setTwilioData(response.data);
      return {
        token: response.data.token,
        identity: response.data.identity,
        phoneNumber: response.data.phoneNumber,
      };
    } catch (error) {
      showToast("Error: Failed to generate Twilio token", "error");
      setCallStatus("Error: Failed to generate Twilio token");
      throw error;
    }
  }

  async function generateDeviceData(token: string) {
    try {
      const twilioData = await generateTwilioToken(token);
      if (!twilioData) {
        throw new Error("Failed to generate Twilio token");
      }
      const stream = await getStream();
      if (!stream) {
        throw new Error("Failed to get audio stream");
      }
      return { twilioData, stream };
    } catch (error) {
      showToast("Error: Failed to initialize device", "error");
      setCallStatus("Error: Failed to initialize device");
      return null;
    }
  }

  function intiateDevice(dataOnSignIn: any): void {
    // Check if device already exists in window object
    if (window.__ROFODIO_DEVICE__ && window.__ROFODIO_DEVICE_INITIALIZED__) {
      setDevice(window.__ROFODIO_DEVICE__);
      return;
    }

    const currentTwilioData: any = twilioData || dataOnSignIn?.twilioData || null;
    const currentStream: MediaStream | null = (stream || dataOnSignIn?.stream) ?? null;

    if (token && currentTwilioData && currentStream) {
      // Only create a new device if one doesn't exist in the window object
      if (!window.__ROFODIO_DEVICE__) {
        const intiatedDevice = new Device(currentTwilioData.token, {
          debug: true,
          logLevel: 1,
          // @ts-expect-error ignore for now
          codecPreferences: ["opus", "pcmu"],
          allowIncomingConnections: true,
          warnings: true,
        });

        // Store the device in the window object
        window.__ROFODIO_DEVICE__ = intiatedDevice;
        window.__ROFODIO_DEVICE_INITIALIZED__ = true;

        setDevice(intiatedDevice);
      } else {
        // Use the existing device
        setDevice(window.__ROFODIO_DEVICE__);
      }
    }
  }

  function handleIncomingCall(call: Call): void {
    const callData: any = {
      accountSid: call.parameters.AccountSid,
      callSid: call.parameters.CallSid,
      from: call.parameters.From,
      to: call.parameters.To?.replace("client:", ""),
      direction: call.parameters._direction,
      startTime: new Date().toISOString(),
    };

    if (callData?.to == twilioData?.identity) {
      setCallStatus(`Incoming call from ${call.parameters.From}`);
      setIncomingCall(call);
      setShowIncomingCall(true);
    }

    // Setup call event handlers
    call.on("cancel", () => {
      setCallStatus("Call cancelled");
      setIncomingCall(null);
      setShowIncomingCall(false);
      setShowActiveCall(false);
    });

    call.on("disconnect", () => {
      setCallStatus("Call ended");
      setIncomingCall(null);
      setActiveCall(null);
      setShowIncomingCall(false);
    });

    call.on("reject", () => {
      setCallStatus("Call rejected");
      setIncomingCall(null);
      setActiveCall(null);
      setShowIncomingCall(false);
      setShowActiveCall(false);
    });
  }

  function answerCall() {
    if (!incomingCall) return;
    incomingCall.accept();
    setCallStatus("Call in progress...");
    setShowIncomingCall(false);
    setShowActiveCall(true);

    incomingCall.on("accept", () => {
      console.log("Incoming Call Data:", incomingCall);
      setCallStarted(true);
      setCallStatus("Call in progress...");
    });

    incomingCall.on("volume", (inputVol, outputVol) => {
      setInputVolume(inputVol);
      setOutputVolume(outputVol);
    });
  }

  async function initiateCall(numberToCall: string) {
    try {
      setCallStatus(`Calling ${numberToCall}...`);
      const call = await device?.connect({
        params: {
          To: numberToCall,
        },
      });

      setActiveCall(call as any);
      if (call) (call as any).theNumber = numberToCall;
      setShowActiveCall(true);

      call?.on("accept", () => {
        setCallStatus("Call in progress...");
        setCallStarted(true);
      });

      call?.on("reject", () => {
        setCallStatus("Call Rejected");
        setActiveCall(null);
        setCallStarted(false);
      });

      call?.on("volume", (inputVol, outputVol) => {
        setInputVolume(inputVol);
        setOutputVolume(outputVol);
      });

      call?.on("disconnect", () => {
        setCallStatus("Call ended");
        setActiveCall(null);
        // setShowActiveCall(false); atemp to make the modal stay
        setCallStarted(false);
      });

      call?.on("cancel", () => {
        setCallStatus("Call cancelled");
        setActiveCall(null);
        setShowActiveCall(false);
        setCallStarted(false);
      });
    } catch (error: any) {
      showToast("Error: Failed to initiate call", "error");
      setCallStatus(`Error: ${error.message}`);
    }
  }

  function leaveCall() {
    if (activeCall) {
      setCallStarted(false);
      setDevice(null);
      setActiveCall(null);
    }
    if (incomingCall) {
      incomingCall.disconnect();
      setIncomingCall(null);
      setShowIncomingCall(false);
    }
    setCallStatus("Call ended");
  }

  function rejectCall() {
    if (!incomingCall) return;

    try {
      incomingCall.reject();
      setCallStarted(false);
      setCallStatus("Call rejected");
      setIncomingCall(null);
      setShowIncomingCall(false);
    } catch (error) {
      showToast("Error: Failed to reject call", "error");
      // Force cleanup if reject fails
      setIncomingCall(null);
      setShowIncomingCall(false);
    }
  }

  // INITIATE DEVICE
  useEffect(() => {
    if (!device && token) {
      // Check if device already exists in window object
      if (window.__ROFODIO_DEVICE__ && window.__ROFODIO_DEVICE_INITIALIZED__) {
        setDevice(window.__ROFODIO_DEVICE__);
      } else {
        generateDeviceData(token).then((data) => {
          intiateDevice(data);
        });
      }
    }
  }, [device, token]);

  // HANDLE CONNECTIONS
  useEffect(() => {
    if (!device) return;

    device.on("registered", () => {
      console.log("Device registered:", device);

      const clientId = device.identity;
      const phoneNumber =
        device.token &&
        JSON.parse(atob(device.token.split(".")[1])).grants?.voice?.incoming
          ?.allow;
      console.log(
        `Device registered for ${clientId} with number ${phoneNumber}`
      );
      setCallStatus(`Ready to make calls`);
    });

    device.on("error", (error) => {
      showToast("Error: Device error", "error");
      setCallStatus(`Error: ${error.message}`);
    });

    device.on("incoming", handleIncomingCall);

    device?.audio?.on("deviceChange", updateAudioDevices);

    // Handle audio device selection
    device.on("ready", async (device) => {
      console.log("Device ready:", device);
      await updateAudioDevices();

      const speakerDevices = await device.audio.availableOutputDevices;
      const microphoneDevices = await device.audio.availableInputDevices;

      if (speakerDevices.size > 0) {
        await device.audio.setOutputDevice(speakerDevices.first().deviceId);
      }
      if (microphoneDevices.size > 0) {
        await device.audio.setInputDevice(microphoneDevices.first().deviceId);
      }
    });

    // Only register if the device is not already registered
    if (device.state !== "registered") {
      device.register();
    }

    // Cleanup on unmount
    return () => {
      // Only destroy the device if we're the last component using it
      // This is a simplified approach - in a real app you might want to 
      // implement a reference counting mechanism
      if (device) {
        device.disconnectAll();

        // We don't destroy the device since it's shared
        // If needed, you could implement a more sophisticated cleanup
        // that only destroys when all consumers are gone
      }
    };
  }, [device]);


  return (
    <CallContext.Provider
      value={{
        generateDeviceData,
        intiateDevice,
        generateTwilioToken,
        answerCall,
        initiateCall,
        leaveCall,
        rejectCall,
        incomingCall,
        activeCall,
        twilioData,
        callStatus,
        inputVolume,
        outputVolume,
        setShowActiveCall,
        showActiveCall,
        isMuted,
        toggleMute,
        setShowIncomingCall,
        showIncomingCall,
        callStarted,
        isNewCallModalOpen,
        setIsNewCallModalOpen,
      }}
    >
      {children}

    </CallContext.Provider>
  );
};
