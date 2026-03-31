import { Building2, Clock, Compass, KeyRound, MapPin, ParkingCircle } from "lucide-react";
import CardContainer from "@rofodio/ui/card-container";
import UniMap from "@rofodio/ui/uni-map";
import { Location } from "@/lib/actions/locations.actions";

interface LocationCoordsProps {
  location: Location;
}

function LocationCoords({ location }: LocationCoordsProps) {
  // Get the working hours for today
  const today = new Date()
    .toLocaleDateString("en-US", { weekday: "long" })
    .toLowerCase() as keyof typeof location.workingHours;
  const todayHours = location?.workingHours[today];
  const workingHoursText = todayHours?.closed ? "Closed Today" : `${todayHours?.open} - ${todayHours?.close}`;

  return (
    <div>
      <CardContainer className="shadow-sm">
        <div className="space-y-4">
          <div>
            {location?.coords ? (
              <UniMap
                className="h-96"
                coordinates={{
                  lat: parseFloat(location.coords?.lat),
                  lng: parseFloat(location.coords?.lng),
                }}
              />
            ) : (
              <div className="h-36 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">No location coordinates available</span>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 p-4 gap-6">
              {/* Location */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                  <MapPin className="w-5 h-5" />
                  <h2 className="font-semibold">{location?.name}</h2>
                </div>
                <p className="ml-7 text-gray-700 dark:text-gray-400">
                  {location?.address?.line1},<br />
                  {location?.address?.city}, {location?.address?.state} {location?.address?.zipCode}
                </p>
              </div>

              {/* Coordinates */}
              <div className="flex flex-col lg:items-center items-start lg:text-center text-left gap-2">
                <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                  <Compass className="w-5 h-5" />
                  <h2 className="font-semibold">Coordinates:</h2>
                </div>
                {location?.coords && (
                  <p className="ml-7 text-gray-700 dark:text-gray-400">
                    {location.coords?.lat}°, {location.coords?.lng}°
                  </p>
                )}
              </div>

              {/* Location Type */}
              <div className="flex flex-col lg:items-end items-start gap-2">
                <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                  <Building2 className="w-5 h-5" />
                  <h2 className="font-semibold">Location type</h2>
                </div>
                <p className="ml-7 text-gray-700 dark:text-gray-400 capitalize">{location?.type}</p>
              </div>

              {/* Working Hours */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                  <Clock className="w-5 h-5" />
                  <h2 className="font-semibold">Working Hours</h2>
                </div>
                <p className="ml-7 text-gray-700 dark:text-gray-400">{workingHoursText}</p>
              </div>

              {/* Parking */}
              <div className="flex flex-col lg:items-center items-start lg:text-center text-left gap-2">
                <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                  <ParkingCircle className="w-5 h-5" />
                  <h2 className="font-semibold">Parking:</h2>
                </div>
                <p className="ml-7 text-gray-700 dark:text-gray-400">
                  {location?.parkingAvailability ? "Available" : "Not Available"}
                </p>
              </div>

              {/* Access */}
              <div className="flex flex-col lg:items-end items-start gap-2">
                <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                  <KeyRound className="w-5 h-5" />
                  <h2 className="font-semibold">Access Instructions</h2>
                </div>
                <p className="ml-7 text-gray-700 dark:text-gray-400">{location?.accessInstructions}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContainer>
    </div>
  );
}

export default LocationCoords;
