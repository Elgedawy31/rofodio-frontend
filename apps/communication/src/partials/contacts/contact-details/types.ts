// Define title type
export type TitleType =
  | "Mr"
  | "Mrs"
  | "Ms"
  | "Miss"
  | "Dr"
  | "Prof"
  | "Rev"
  | "Hon";

export const titleOptions: TitleType[] = [
  "Mr",
  "Mrs",
  "Ms",
  "Miss",
  "Dr",
  "Prof",
  "Rev",
  "Hon",
];

// Define group type
export type GroupType = "GC" | "Adjuster" | "Vendor" | "Supplier" | "";
export const groupTypeOptions: GroupType[] = [
  "GC",
  "Adjuster",
  "Vendor",
  "Supplier",
];

// Define form values interface
export interface FormValues {
  title: TitleType; // For title (mr, mrs, ms)
  groupType?: GroupType; // For group type (GC, Adjuster, Vendor, Supplier)
  firstName: string;
  lastName: string;
  phoneNumber?: string; // For input field
  phoneNumbers: { phone: string; phoneType: string }[]; // Array of phone numbers
  email?: string; // For input field
  emails: { email: string; emailType: string }[]; // Array of emails
  street?: string; // For street address input
  city?: string; // For city input
  state?: string; // For state input
  zipCode?: string; // For zip code input
  country?: string; // For country input
  addresses: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    addressType: string;
  }[]; // Array of addresses
  phonetic?: string; // For phonetic name
  nickname?: string; // For nickname
}

// Type options
export type PhoneType = "mobile" | "work" | "home" | "main" | "other";
export const phoneTypeOptions: PhoneType[] = [
  "mobile",
  "work",
  "home",
  "main",
  "other",
];

export type EmailType = "work" | "home" | "other";
export const emailTypeOptions: EmailType[] = ["work", "home", "other"];

export type AddressType = "home" | "work" | "other";
export const addressTypeOptions: AddressType[] = ["home", "work", "other"];
