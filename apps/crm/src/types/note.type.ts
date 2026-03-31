export default interface Note {
  // document?: {
  //   _id: string;
  //   title: string;
  //   type: string;
  //   url: string;
  // };
  _id: string;
  title: string;
  description: string;
  teamMember: string;
  project: {
    _id: string;
    name: string;
    type: string;
    id: string;
  };
  document: {
    title: string;
    type: string;
    url: string;
    size: number;
  };
  contact: {
    name: {
      title: string;
      first: string;
      second: string;
      last: string;
    };
    _id: string;
    fullName: string;
    id: string;
  };
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  id: string;
}
