import React from "react";
import { ArrowBigLeft } from "lucide-react";

interface DialPadViewProps {
  view: string;
  setView: (view: string) => void;
  numberPad: string;
  setNumberPad: React.Dispatch<React.SetStateAction<string>>;
}

const DialPadView: React.FC<DialPadViewProps> = ({
  view,
  setView,
  numberPad,
  setNumberPad,
}) => {
  return (
    <div
      className={`absolute inset-0 transform transition-transform duration-300 flex justify-center items-center  ${view === "dailPad" ? "translate-x-0" : "translate-x-full"
        }`}
    >
      <div className="flex flex-col  w-full px-5 pb-6  mt-[25%] ">
        <div className="flex w-full items-center justify-start gap-2">
          <button
            onClick={() => setView("controls")}
            className="self-center  text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
          >
            <ArrowBigLeft size={28} />
          </button>
          <input
            type="text"
            value={numberPad}
            onChange={(e) => {
              const value = e.target.value;
              if (/^\d*$/.test(value)) {
                setNumberPad(value);
              }
            }}
            placeholder="Enter phone number"
            className="w-[80%] text-2xl font-medium focus:outline-none bg-transparent px-2 self-center rounded-lg"
          />
        </div>
        <div className="grid grid-cols-3 gap-4 p-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, "*", 0, "#"].map((num) => (
            <button
              key={num}
              onClick={() => setNumberPad((prev) => prev + num)}
              className="w-full h-14 rounded-xl bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 text-xl font-medium transition-colors"
            >
              {num}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DialPadView;
