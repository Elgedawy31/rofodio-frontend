export default interface Transaction {
  _id: string;
  title: string;
  recordType: string;
  amount: number;
  job: string | null;
  project: string | null;
  payee: string;
  method: string;
  commitmentDate: string;
  dueDate: string;
  description: string;
  referenceNumber: string;
  attachment: any[];
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  id: string;
}
export interface Accounting {
  transactions: Transaction[];
  contract: number;
  received: number;
  remaining: number;
  actualCost: number;
  PL: number;
  _id: string;
  id: string;
}
