export type User = {
  id: string;
  email: string;
  password: string;
  fullName: string;
  role: "user" | "admin" | "super admin";
  image?: string;
};
