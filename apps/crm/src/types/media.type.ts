interface Media {
  id: number;
  title: string;
  job: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  startDate: "";
  endDate: "";
  members: [];
  priority: "pending";
}

export default Media;
