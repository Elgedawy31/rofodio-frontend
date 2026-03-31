import { Accounting } from "./transaction.type";

export default interface Job {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  estimatedEndDate: string;
  budget: number;
  project: string;
  documents: any[];
  tags: Array<{
    _id: string;
    name: string;
    color: string;
    removeProcedure: any;
    id: string;
  }>;
  teamMembers: Array<{
    _id: string;
    user: any;
    position: string;
  }>;
  teamManager: string;
  tasks: any[];
  milestone: {
    name: string;
    description: string;
    steps: Array<{
      style: {
        icon: string;
        bgColor: string;
        color: string;
      };
      image: any;
      id: number;
      order: number;
      activeView: string;
      label: string;
      completed: boolean;
      createdAt: string;
      updatedAt: string;
    }>;
    currentStep: number;
    category: string;
    _id: string;
    createdAt: string;
    updatedAt: string;
  };
  warranty: any[];
  createdBy: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    email: string;
    fullName: string;
    id: string;
  };
  updatedBy: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    email: string;
    fullName: string;
    id: string;
  };
  media: any[];
  createdAt: string;
  updatedAt: string;
  taskCount: number;
  accounting?: Accounting;
}
