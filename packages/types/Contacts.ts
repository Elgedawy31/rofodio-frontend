export interface Contact {
  id: string;
  title?: string;
  groupType?: string;
  firstName: string;
  lastName: string;
  name: string;
  phoneNumber: string;
  email: string;
  tags: string[];
  avatar: string;
  notes: any[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  scheduledMessages: {
    id: string;
    sendAt: string;
    sender: {
      id: string;
      name: string;
      phoneNumber: string | null;
    };
  }[];
  callHistory: any[];
}
