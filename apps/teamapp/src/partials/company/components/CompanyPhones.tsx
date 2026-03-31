import { Phone } from "lucide-react";
import SystemNumbers from "./SystemNumbers";



const CompanyPhones = () => {
  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700">
      <div className="flex justify-between items-center p-6 ">
        <div className="flex items-center">
          <Phone className="mr-2 text-primary-600 dark:text-primary-500" size={20} />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Phone Numbers</h2>
        </div>
      </div>
      <SystemNumbers />
    </div>
  );
};

export default CompanyPhones;
