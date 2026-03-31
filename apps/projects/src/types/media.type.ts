import { Tag } from "./tags.types";

interface Media {
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  size: string;
  url: string;
  tags: Tag[];
  type: string;
  _id: string;
}

export default Media;
