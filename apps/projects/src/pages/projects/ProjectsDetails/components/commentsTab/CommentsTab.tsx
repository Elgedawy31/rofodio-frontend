import React from "react";
import {
  Video,
  FileBarChart,
  Mail,
  ListFilter,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@heroui/button";
import TabHeader from "@rofodio/ui/tab-header";

// Types
type IconType = "meeting" | "report" | "email";

interface CardProps {
  children: React.ReactNode;
}

interface NotificationCardProps {
  icon?: IconType;
  title: string;
  type: string;
  date: string;
  subtitle?: string;
  from?: string;
}

interface CommentCardProps {
  avatar?: string;
  author: string;
  date: string;
  content: string;
}

// Card wrapper component for consistent styling
const Card: React.FC<CardProps> = ({ children }) => (
  <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md dark:shadow-gray-900/10 dark:hover:shadow-gray-900/20 transition-shadow duration-200 mb-4">
    <div className="flex items-start gap-4">{children}</div>
  </div>
);

// Main notification card component
const NotificationCard: React.FC<NotificationCardProps> = ({
  icon = "meeting",
  title,
  type,
  date,
  subtitle,
  from,
}) => {
  const getIcon = (): React.ReactNode => {
    switch (icon) {
      case "meeting":
        return (
          <Video className="w-8 h-8 text-primary-600 dark:text-primary-300" />
        );
      case "report":
        return (
          <FileBarChart className="w-8 h-8 text-primary-600 dark:text-primary-300" />
        );
      case "email":
        return <Mail className="w-8 h-8 text-primary-600 dark:text-primary-300" />;
      default:
        return null;
    }
  };

  return (
    <Card>
      <div className="flex-shrink-0">{getIcon()}</div>
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white">
              {title}
            </h3>
            <p className="text-gray-700 dark:text-gray-300">{type}</p>
            {subtitle && (
              <p className="text-gray-700 dark:text-gray-300 text-sm mt-1">
                {subtitle}
              </p>
            )}
            {from && (
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                From: {from}
              </p>
            )}
          </div>
          <span className="text-gray-500 dark:text-gray-400 text-sm">
            {date}
          </span>
        </div>
      </div>
    </Card>
  );
};

// Comment card variation
const CommentCard: React.FC<CommentCardProps> = ({
  avatar,
  author,
  date,
  content,
}) => (
  <Card>
    <div className="flex-shrink-0">
      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
        {avatar ? (
          <img
            src={avatar}
            alt={`${author}'s avatar`}
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <span className="text-gray-600 dark:text-gray-300">
            {author.charAt(0)}
          </span>
        )}
      </div>
    </div>
    <div className="flex-1">
      <div className="flex justify-between items-start">
        <h3 className="font-medium text-gray-900 dark:text-white">{author}</h3>
        <span className="text-gray-400 dark:text-gray-500 text-sm">{date}</span>
      </div>
      <p className="text-gray-600 dark:text-gray-300 mt-1">{content}</p>
    </div>
  </Card>
);

// Example usage component with type safety
const NotificationList: React.FC = () => {
  // Example notifications data with proper typing
  const notifications: NotificationCardProps[] = [
    {
      icon: "meeting",
      title: "Weekly Progress Review",
      type: "Meeting",
      date: "13/5/2025",
      subtitle: "5 participants",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "report",
      title: "Safety Inspection Report",
      type: "Report",
      date: "13/5/2025",
      from: "Safety Officer",
    },
    {
      icon: "email",
      title: "Material Delivery Update",
      type: "Email",
      date: "13/5/2025",
      from: "Supplier",
    },
  ];

  return (
    <div className="space-y-3">
      <TabHeader title="Communications" subtitle="Recent Jobs in last month" />
      <div className="lg:grid lg:grid-cols-2 lg:gap-4">
        {notifications.map((notification, index) => (
          <NotificationCard key={index} {...notification} />
        ))}
      </div>
    </div>
  );
};

export type { NotificationCardProps, CommentCardProps };
export { NotificationCard, CommentCard };
export default NotificationList;
