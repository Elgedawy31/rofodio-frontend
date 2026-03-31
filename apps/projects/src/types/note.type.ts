import Contact from "./contact.type";
import { Project } from "./project.type";

export default interface Note {
  _id: string;
  title: string;
  description: string;
  teamMember: string;
  project: Project;
  document: {
    title: string;
    type: string;
    url: string;
    size: number;
  };
  contact: Contact;
  createdBy: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
  };
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  id: string;
}
