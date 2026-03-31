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

export interface CallParameters {
  AccountSid: string;
  CallSid: string;
  From: string;
  To?: string;
  _direction: string;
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
export interface CurrentCall {
  _id?: string;
  id?: string;
  accountSid: string;
  callSid: string;
  from: string;
  to: string;
  direction: string;
  startTime: string;
  status: string;
  duration?: string;
  time: string;
  phone: string;
  flag: string;
  name: string;
}

export interface ExtendedCall extends Call {
  theNumber?: string;
}
export interface CallStats {
  incomingCalls: { count: number; calls: CallData[] };
  outgoingCalls: { count: number; calls: CallData[] };
  missedCalls: { count: number; calls: CallData[] };
  totalCalls: number;
}
