export default interface Location {
  _id: string;
  type: string;
  owner: {
    _id: string;
    name: {
      title: string;
      first: string;
      last: string;
    };
    contacts: {
      email: string;
      phone: string;
    };
  };
  projects: string[];
  name: string;
  address: {
    line1: string;
    line2: string;
    zipCode: string;
    city: string;
    state: string;
    country: string;
  };
  coords: {
    lat: number;
    lng: number;
  };
  accessInstructions: string;
  workingHours: {
    monday: {
      open: string;
      close: string;
      closed: boolean;
    };
    tuesday: {
      open: string;
      close: string;
      closed: boolean;
    };
    wednesday: {
      open: string;
      close: string;
      closed: boolean;
    };
    thursday: {
      open: string;
      close: string;
      closed: boolean;
    };
    friday: {
      open: string;
      close: string;
      closed: boolean;
    };
    saturday: {
      open: string;
      close: string;
      closed: boolean;
    };
    sunday: {
      open: string;
      close: string;
      closed: boolean;
    };
  };
  parkingAvailability: boolean;
  createdAt: string;
  updatedAt: string;
  totalJobs: number;
  __v: number;
}
