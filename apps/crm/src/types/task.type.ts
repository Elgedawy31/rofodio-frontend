interface Task {
  title: string;
  job: string;
  description: string;
  date: string;
  members: string[];
  priority: "low" | "high" | "medium";
  status: "pending" | "inProgress" | "completed";
}

export type { Task };
