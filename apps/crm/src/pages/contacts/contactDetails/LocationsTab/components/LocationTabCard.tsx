import { Pencil, Trash2, MapPin, ListChecks } from "lucide-react";
import DeleteModal from "@rofodio/ui/del-modal";
import { useNavigate } from "react-router-dom";
import UniMap from "@rofodio/ui/uni-map";
import UniCard from "@rofodio/ui/uni-card";
import axios from "axios";
import toast from "react-hot-toast";
import { useDisclosure } from "@heroui/react";
import Location from "@/types/location.types";
import { useDeleteLocation } from "@/lib/actions/locations.actions";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

const LocationTabCard = ({ location }: { location: Location }) => {
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();
  const navigate = useNavigate();

  const { deleteLocation, isPending } = useDeleteLocation({ id: location?._id });

  const handleDelete = async () => {
    try {
      await deleteLocation({ id: location?._id });
      toast.success("Location deleted successfully");
      onClose();
    } catch (error) {
      if (error instanceof Error) {
        if (axios.isAxiosError(error)) {
          showErrorToast(error.response?.data.message || "An unexpected error occurred");
        } else {
          showErrorToast(error.message);
        }
      } else {
        showErrorToast("An unexpected error occurred");
      }
    }
  };
  return (
    <UniCard>
      {/* Title and Actions Section */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-medium capitalize hover:underline hover:scale-[1.1] cursor-pointer transition" onClick={() => navigate(`${mainPath}/locations/${location._id}`)}>{location.name}</h2>
        <div className="flex space-x-2">
          {/* <button className="w-7 h-7 flex justify-center items-center bg-[#EBF3FF] hover:bg-gray-100 rounded-full transition-colors">
                        <Pencil
                            onClick={() => navigate(`${mainPath}/locations/${location._id}`)}
                            // onClick={() => (window.scrollY = 0)}
                            className="w-5 h-5 text-gray-600"
                        />
                    </button> */}
          <button
            onClick={onOpen}
            className="w-7 h-7 flex justify-center items-center bg-[#EBF3FF] hover:bg-gray-100 rounded-full transition-colors">
            <Trash2 className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Map Section */}
      <div className="relative gap-2 flex flex-col rounded-[30px] mb-4">
        <UniMap
          className="h-48"
          coordinates={{
            lat: location?.coords?.lat,
            lng: location?.coords?.lng,
          }}
        />

        <div className="flex items-center space-x-2">
          <MapPin className="w-5 h-5 text-primary-700 dark:text-primary-300" />
          <span className="text-[#101010] dark:text-gray-200 leading-[18px]">
            {" "}
            {location?.address?.line1},{location?.address?.line2 ? location?.address?.line2 + "," : ""}
            {location?.address?.city},{location?.address?.state}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-1 justify-center ">
            <MapPin className=" text-primary-500 dark:text-primary-300 w-5 h-5" />
            <span className="text-primary-500 dark:text-primary-300 leading-[18px]">Location Type</span>
          </div>
          <h1 className="leading-[18px] ml-2">{location?.type}</h1>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1 justify-center ">
            <ListChecks className=" text-primary-500 dark:text-primary-300 w-5 h-5" />
            <span className="text-primary-500 dark:text-primary-300 leading-[18px]">Job Numbers</span>
          </div>
          <h1 className="leading-[18px] ml-2">{location?.totalJobs || 0}</h1>
        </div>
      </div>

      {isOpen && (
        <DeleteModal
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          onClose={onClose}
          deleteHandler={handleDelete}
          isPending={isPending}
          deleteMessage={`Are you sure you want to delete Location "${location?.name}"?`}
        />
      )}
    </UniCard>
  );
};

export default LocationTabCard;
