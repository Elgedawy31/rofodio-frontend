import React from "react";
import { Pencil, Trash2, MapPin, Mail, User } from "lucide-react";
import { Location, useDeleteLocation } from "@/lib/actions/locations.actions";
import DeleteModal from "@rofodio/ui/del-modal";
import { useNavigate } from "react-router-dom";
import UniMap from "@rofodio/ui/uni-map";
import UniCard from "@rofodio/ui/uni-card";
import { Avatar } from "@heroui/react";

interface LocationCardProps {
  location: Location;
}

const LocationCard = ({ location }: LocationCardProps) => {
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const navigate = useNavigate();
  const { deleteLocation, isPending: isDeleting } = useDeleteLocation({
    id: location?._id,
  });
  const handleDelete = async () => {
    try {
      await deleteLocation({ id: location?._id });
      setIsDeleteOpen(false);
    } catch (error) {
      console.error("Error deleting location:", error);
    }
  };

  return (
    <UniCard>
      {/* Title and Actions Section */}
      <div className="pb-2 flex justify-between items-center">
        <h2
          className="text-xl font-bold cursor-pointer hover:underline hover:text-primary-700 dark:text-white dark:hover:text-primary-400 hover:scale-[0.98] transition-all"
          onClick={() => navigate(location?._id)}>
          {location?.name}
        </h2>
        <div className="flex space-x-2">
          <button
            onClick={() => {
              navigate(`edit/${location?._id}`);
            }}
            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
            <Pencil className="w-4 h-4 text-gray-600" />
          </button>
          <button
            onClick={() => setIsDeleteOpen(true)}
            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
            <Trash2 className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Map Section */}
      <div className="relative gap-2 flex flex-col rounded-3xl">
        {location?.coords ? (
          <UniMap
            className="h-36"
            coordinates={{
              lat: parseFloat(location?.coords?.lat),
              lng: parseFloat(location?.coords?.lng),
            }}
          />
        ) : (
          <div className="h-36 bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-gray-500">No location coordinates available</span>
          </div>
        )}

        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-primary-600" />
          <span className="text-base font-semibold">
            {`${location?.address?.line1}, ${location?.address?.city}, ${location?.address?.state} ${location?.address?.zipCode}`}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 pb-0">
        <div className="flex items-center space-x-3">
          <Avatar radius="full" size="lg" className=" ml-2 cursor-pointer" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-primary-600" />
              <div className="text-gray-600 dark:text-gray-400 text-sm">
                {`${location?.owner?.name?.title} ${location?.owner?.name?.first} ${location?.owner?.name?.last}`}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Mail className="w-4 h-4 text-primary-600" />
              <a
                href={`mailto:${location?.owner?.contacts?.email}`}
                className="text-gray-600 dark:text-gray-400 text-sm hover:text-primary-600">
                {location?.owner?.contacts?.email}
              </a>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-primary-600" />
              <div className="text-gray-600 dark:text-gray-400 text-sm capitalize">{location?.type}</div>
            </div>
          </div>
        </div>
      </div>

      {isDeleteOpen && (
        <DeleteModal
          isOpen={isDeleteOpen}
          onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
          onClose={() => setIsDeleteOpen(false)}
          deleteHandler={handleDelete}
          isPending={isDeleting}
          deleteMessage={`Are you sure you want to delete Location "${location?.name}"?`}
        />
      )}
    </UniCard>
  );
};

export default LocationCard;