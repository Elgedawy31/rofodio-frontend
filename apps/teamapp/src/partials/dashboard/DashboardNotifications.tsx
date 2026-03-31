import { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { NotificationInterface } from "@rofodio/types/notification";
import showToast from "@rofodio/utils/show-toast";
import NotificationCard from "./NotificationCard";
import NotificationDetailsModal from "./NotificationDetailsModal";
import RemoveAllNotificationsModal from "./RemoveAllNotificationsModal";

const DashboardNotifications = () => {
  const [notificationDetailsOpen, setNotificationDetailsOpen] =
    useState<boolean>(false);
  const [deletingAllNotifications, setDeletingAllNotifications] = useState<boolean>(false);
  const [selectedNotification, setSelectedNotification] =
    useState<NotificationInterface | null>(null);
  const [removeModalOpen, setRemoveModalOpen] = useState<boolean>(false);
  const [triggerNotificationsRefresh, setTriggerNotificationsRefresh] =
    useState<number>(0);

  const handleRemoveAllNotifications = async (): Promise<void> => {
    try {
      setDeletingAllNotifications(true);
      const token = Cookies.get("token");
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/notifications?duration=immediate`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          data: {
            deleteAll: true,
          },
        }
      );
      setTriggerNotificationsRefresh((prev) => prev + 1);
      setRemoveModalOpen(false);
      showToast("All notifications deleted successfully", "success");
    } catch (error) {
      showToast(`Error deleting all notifications : ${error}`, "error");
    } finally {
      setDeletingAllNotifications(false);
    }
  };
  return (
    <>
      <NotificationCard
        setNotificationDetailsOpen={setNotificationDetailsOpen}
        setSelectedNotification={setSelectedNotification}
        setRemoveModalOpen={() => setRemoveModalOpen(true)}
        triggerRefresh={0}
        className=""
      />
      <NotificationDetailsModal
        modalOpen={notificationDetailsOpen}
        setModalOpen={setNotificationDetailsOpen}
        selectedNotification={selectedNotification}
      />
      <RemoveAllNotificationsModal
        modalOpen={removeModalOpen}
        setModalOpen={setRemoveModalOpen}
        handleRemove={handleRemoveAllNotifications}
      />
    </>
  )
}

export default DashboardNotifications
