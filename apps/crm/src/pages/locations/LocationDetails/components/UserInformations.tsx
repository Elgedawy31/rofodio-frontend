import { User, Phone, Mail } from "lucide-react";
import { Avatar } from "@heroui/react";
import avatar from "@/assets/imgs/avatar.jpg";
import { Location } from "@/lib/actions/locations.actions";

interface ContactInformationProps {
  location: Location;
}

const ContactInformation = ({ location }: ContactInformationProps) => {
  const fullName = `${location?.owner?.name?.title} ${location?.owner?.name?.first} ${location.owner?.name?.last}`;

  return (
    <div className="w-full pb-6 pt-4 px-4 ">
      <div className="flex flex-col md:flex-row items-center gap-4">
        <Avatar src={avatar} className="w-12 h-12" alt={fullName} />

        <div className="flex flex-col gap-1 flex-1">
          <h2 className="text-lg font-semibold">Contact information</h2>

          <div className="flex gap-8">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-primary-500 dark:text-primary-300" />
              <span className="text-sm text-gray-700 dark:text-gray-400">{fullName}</span>
            </div>

            {location?.owner?.contacts?.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary-500 dark:text-primary-300" />
                <a
                  href={`tel:${location?.owner?.contacts?.phone}`}
                  className="text-sm text-gray-700 dark:text-gray-400 hover:text-primary-500 dark:text-primary-300 dark:hover:text-primary-500 dark:text-primary-300 transition-colors">
                  {location?.owner?.contacts?.phone}
                </a>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary-500 dark:text-primary-300" />
              <a
                href={`mailto:${location?.owner?.contacts?.email}`}
                className="text-sm dark:text-gray-400 hover:text-primary-500 dark:text-primary-300 dark:hover:text-primary-500 dark:text-primary-300 transition-colors">
                {location?.owner?.contacts?.email}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactInformation;
