import UniCard from "@rofodio/ui/uni-card";
import { Accounting } from "@/types/transaction.type";
import { calculatePercentage } from "@/utils/general";
import { Progress } from "@heroui/react";
import { FileText, DollarSign, PieChart, CoinsIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function FinancialsTabCard({ accounting }: { accounting: Accounting }) {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<
    {
      title: string;
      value: string;
      icon: React.ForwardRefExoticComponent<React.RefAttributes<SVGSVGElement>>;
      color: string;
    }[]
  >([]);

  useEffect(() => {
    if (accounting) {
      const metrics = [
        {
          title: "Contract",
          value: accounting.contract.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          }),
          icon: FileText,
          color: "text-primary-600",
        },
        {
          title: "Received",
          value: accounting.received.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          }),
          icon: DollarSign,
          color: "text-primary-600",
        },
        {
          title: "Remaining",
          value: accounting.remaining.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          }),
          icon: PieChart,
          color: "text-primary-600",
        },
        {
          title: "Costs",
          value: accounting.actualCost.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          }),
          icon: CoinsIcon,
          color: "text-primary-600",
        },
      ];
      //   @ts-ignore
      setMetrics(metrics);
    }
  }, []);
  return (
    <UniCard>
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-medium duration-300 cursor-pointer text-[#101010] dark:text-white">
              Monthly Payment
            </h1>
            {/* <div
              onClick={() => navigate("fniancial-record-jobs/123")}
              className="flex items-center justify-center w-10 h-10 bg-gray-100 hover:bg-gray-200 cursor-pointer group transition-colors rounded-full"
            >
              <Pencil className="w-5 h-5 text-gray-600 group-hover:scale-[1.1] transition-transform " />
            </div> */}
          </div>
        </div>

        <div className="ml-4">
          <div className="space-y-2">
            <p className="text-gray-500 dark:text-gray-400">Budget Progress</p>
            {accounting.contract ? (
              <>
                <Progress
                  size="md"
                  value={calculatePercentage(
                    accounting.received,
                    accounting.contract
                  )}
                  color="success"
                  className="h-2"
                />
                <p className="text-gray-500">
                  {calculatePercentage(
                    accounting.received,
                    accounting.contract
                  )}
                  % Completed
                </p>
              </>
            ) : null}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 ml-4">
          {metrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <div key={index} className="flex flex-row gap-3 p-4  rounded-lg">
                <div className="flex gap-2 mt-1">
                  {/* @ts-ignore */}
                  <Icon className="w-6 h-6 text-primary-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-primary-500 dark:text-primary-300 leading-[18px] truncate">
                    {metric.title}
                  </h3>
                  <p className="text-[#101010] dark:text-gray-200 leading-[18px] truncate">
                    {metric.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <div>
          <div className="flex flex-col gap-4">
            <h2 className="text-primary-500 dark:text-primary-300">
              Recent Transactions:
            </h2>
            <ul className="pl-4 flex flex-col gap-1.5 max-h-32 overflow-auto pr-2">
              {accounting.transactions.map((item, index) => (
                <li key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#101010] leeading-[18px] dark:text-gray-100">
                      • {item.title}
                    </span>
                    <span className="text-sm text-[#808081] dark:text-gray-400 ml-2">
                      {new Date(item.dueDate).toISOString().split("T")[0]}
                    </span>
                  </div>
                  <span className="text-red-500">
                    ${item.amount.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </UniCard>
  );
}

export default FinancialsTabCard;
