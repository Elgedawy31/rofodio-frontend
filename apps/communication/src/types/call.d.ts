declare module "host/call-context" {
  import { Call } from "@twilio/voice-sdk";

  export interface TwilioData {
    token: string;
    identity: string;
    phoneNumber: string;
  }

  export interface DeviceData {
    twilioData: TwilioData;
    stream: MediaStream;
  }

  export interface CallData {
    _id?: string;
    id?: string;
    accountSid: string;
    callSid: string;
    from: string;
    to: string;
    direction: string;
    startTime: string;
    status?: string;
    duration?: string;
  }

  export interface ExtendedCall extends Call {
    theNumber?: string;
  }

  export interface CallContextType {
    generateDeviceData: (token: string) => Promise<DeviceData | null>;
    intiateDevice: (dataOnSignIn: DeviceData | null) => void;
    generateTwilioToken: (
      token: string,
      number: string
    ) => Promise<TwilioData | null>;
    answerCall: () => void;
    initiateCall: (numberToCall: string) => Promise<void>;
    leaveCall: () => void;
    rejectCall: () => void;
    incomingCall: Call | null;
    outgoingCall: Call | null;
    activeCall: ExtendedCall | null;
    twilioData: TwilioData | null;
    callStatus: string;
    inputVolume: number;
    outputVolume: number;
    setShowActiveCall: React.Dispatch<React.SetStateAction<boolean>>;
    showActiveCall: boolean;
    isMuted: boolean;
    toggleMute: () => void;
    setShowIncomingCall: React.Dispatch<React.SetStateAction<boolean>>;
    showIncomingCall: boolean;
    callStarted: boolean;
    isNewCallModalOpen: boolean;
    setIsNewCallModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  }

  export const UseCall: () => CallContextType;
  export const CallProvider: React.FC<{ children: React.ReactNode }>;
}
