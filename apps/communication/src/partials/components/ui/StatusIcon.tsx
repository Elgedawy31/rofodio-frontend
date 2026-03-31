import { Loader, Mail, MailCheck, MailWarning, TriangleAlert } from "lucide-react";

interface IProps {
  status: string
}

const StatusIcon = ({ status }: IProps) => {
  const getIconColor = () => {
    switch (status?.toLowerCase()) {
      case "sent":
        return "text-green-500";
      case "failed":
        return "text-red-500";
      case "pending":
        return "text-orange-500";
      case "delivered":
        return "text-primary-500";
      case "undelivered":
        return "text-orange-300";
      default:
        return "text-gray-500 dark:text-gray-300";
    }
  };

  return (
    <div className={`flex items-center ${getIconColor()}`}>
      {status?.toLowerCase() === "sent" && <Mail />}
      {status?.toLowerCase() === "failed" && <TriangleAlert />}
      {status?.toLowerCase() === "delivered" && <MailCheck />}
      {status?.toLowerCase() === "undelivered" && <MailWarning />}
      {status?.toLowerCase() === "pending" && <Loader />}
    </div>
  );
};

export default StatusIcon