import { FileMetadata } from "@/lib/actions/upload.actions";
import { Accounting } from "./transaction.type";
import { Milestone } from "./milestone.type";

export default interface Contact {
  image?: FileMetadata | null;
  name: {
    title: string;
    first: string;
    second: string;
    last: string;
  };
  address: {
    line1: string;
    line2: string;
    zipCode: string;
    city: string;
    state: string;
    country: string;
  };
  contacts: {
    email: string;
    phone: string;
    mobile: string;
    work: string;
  };
  coords: {
    lat: number;
    lng: number;
  };
  industry: string;
  milestone: Milestone | null;
  company: string;
  position: string;
  notes: any[];
  contractSigned: boolean;
  locations: any[];
  _id: string;
  type: string;
  billingIsSame: boolean;
  billingAddress: {
    line1: string;
    line2: string;
    zipCode: string;
    city: string | null;
    state: string | null;
  };
  active: boolean;
  representative: string | null;
  tags:
    | {
        _id: string;
        name: string;
        bgColor: string;
        color: string;
        icon: string;
        description: string;
        procedure: any | null;
        removeProcedure: any | null;
        id: string;
      }[]
    | null;
  status: {
    bgColor: string;
    color: string;
    icon: string;
    name: string;
    id: string;
  } | null;
  milestones: any[];
  metadata: {
    communicationMethod: string;
    trashCanType: string;
    trashCollectionSP: string;
    pickupDay: string;
    cleaningTime: string;
    preferredCent: string;
    product: {
      _id: string;
      type: string;
      name: string;
      description: string;
      catalog: any[];
      category: {
        _id: string;
        name: string;
        description: string;
        __v: number;
        id: string;
      };
      measurementUnit: string;
      tags: any[];
      promos: any[];
      plans: {
        active: boolean;
        isPublic: boolean;
        category: string;
        name: string;
        timePlan: boolean;
        interval: string;
        duration: number | null;
        quantity: number;
        price: number;
        description: string;
        averageTime: number;
        terms: string;
        _id: string;
        createdAt: string;
        updatedAt: string;
        id: string;
      }[];
      __v: number;
      id: string;
    };
    plan: {
      active: boolean;
      isPublic: boolean;
      category: string;
      name: string;
      timePlan: boolean;
      interval: string;
      duration: number | null;
      quantity: number;
      price: number;
      description: string;
      averageTime: number;
      terms: string;
      _id: string;
      createdAt: string;
      updatedAt: string;
      id: string;
    };
  };
  stripeId: string;
  paymentMethodConfirmed: boolean;
  area: string;
  __v: number;
  fullName: string;
  id: string;
  accounting: Accounting | null;
}
