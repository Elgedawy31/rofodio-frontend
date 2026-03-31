import { Category } from "./categories.types";

interface Status {
  _id: string;
  id: string;
  name: string;
  category: Category;
  bgColor: string;
  color: string;
  icon: string;
}

export type { Status };
