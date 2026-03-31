import React from "react";
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed } from "lucide-react";
import moment from "moment";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { Link } from "react-router-dom";

interface Call {
  id: string;
  type: string;
  duration: number;
  createdAt: string;
}

const ContactCallHistory = () => {
  // Get the selected contact from the Redux store
  const { selectedContact } = useSelector((state: RootState) => state.contacts);

  // Get the call history from the selected contact
  const calls = selectedContact?.callHistory || [];

  return (
    <div className="mt-8">
      <h3 className="font-semibold dark:text-white text-xl flex items-center gap-3 mb-4">
        <Phone className="w-5 h-5" /> Call History
      </h3>
      <div className="h-[250px] overflow-y-auto custom-scrollbar border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
        {calls && calls.length > 0 ? (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {calls.map((call: Call) => (

              <Link to={`/communication/calls/${call.id}`} key={call.id}>
                <div
                  key={call.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <div className="flex items-center gap-2">
                    {call.type === "incoming" ? (
                      <PhoneIncoming className="text-green-500 w-4 h-4" />
                    ) : call.type === "outgoing" ? (
                      <PhoneOutgoing className="text-blue-500 w-4 h-4" />
                    ) : (
                      <PhoneMissed className="text-red-500 w-4 h-4" />
                    )}
                    <div>
                      <p className="font-medium text-sm">
                        {call.type.charAt(0).toUpperCase() + call.type.slice(1)} Call
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-300">
                        {moment(call.createdAt).format("MMM DD, YYYY h:mm A")}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-sm">
                      {Math.floor(call.duration / 60)}:
                      {(call.duration % 60).toString().padStart(2, "0")}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-300">
                      Duration
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-300">
            No call history available
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactCallHistory;
