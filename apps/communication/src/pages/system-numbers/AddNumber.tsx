import React, { useState, useEffect, useMemo } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import FilterModal from "../../partials/systemNumbers/FilterModal";
import PageHeader from "../../components/ui/PageHeader";
import { useDispatch, useSelector } from "react-redux";
import { fetchAvailableNumbers } from "../../store/slices/phoneNumbersSlice";
import Table from "../../components/Table";
import { AppDispatch, RootState } from "../../store/store";

interface FilterValues {
  countryCode: string;
  areaCode: string;
  limit: string;
  voiceEnabled: boolean
  smsEnabled: boolean
  mmsEnabled: boolean
  faxEnabled: boolean

}

interface AvailableNumberCapabilities {
  voice: boolean;
  SMS: boolean;
  MMS: boolean;
}

interface AvailableNumber {
  phoneNumber: string;
  friendlyName: string;
  capabilities: AvailableNumberCapabilities;
  isoCountry: string;
  region: string;
  locality: string;
}

interface FilterData {
  countryCode: string;
  areaCode: string;
  voiceEnabled: boolean;
  smsEnabled: boolean;
  mmsEnabled: boolean;
  faxEnabled: boolean;
}

function AddNumber() {
  const dispatch = useDispatch<AppDispatch>();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filterValues, setFilterValues] = useState<FilterValues>({
    countryCode: "US",
    areaCode: "205",
    limit: "10",
    voiceEnabled: true,
    smsEnabled: true,
    mmsEnabled: true,
    faxEnabled: false,

  });

  const handleFilterApply = (filterData: FilterData) => {
    // Update filterValues with the new values
    setFilterValues(prevValues => ({
      ...prevValues,
      countryCode: filterData.countryCode,
      areaCode: filterData.areaCode,
      voiceEnabled: filterData.voiceEnabled,
      smsEnabled: filterData.smsEnabled,
      mmsEnabled: filterData.mmsEnabled,
      faxEnabled: filterData.faxEnabled,
    }));

    // Create a complete params object with all required API parameters
    const params = {
      countryCode: filterData.countryCode,
      areaCode: filterData.areaCode,
      limit: filterValues.limit,
      voiceEnabled: filterData.voiceEnabled,
      smsEnabled: filterData.smsEnabled,
      mmsEnabled: filterData.mmsEnabled,
      faxEnabled: filterData.faxEnabled,
    };

    dispatch(fetchAvailableNumbers(params));
  };

  useEffect(() => {
    const params = {
      countryCode: filterValues.countryCode || "US",
      areaCode: filterValues.areaCode || "+1",
      limit: "10",
      voiceEnabled: filterValues.voiceEnabled || false,
      smsEnabled: filterValues.smsEnabled || false,
      mmsEnabled: filterValues.mmsEnabled || false,
      faxEnabled: filterValues.faxEnabled || false,
    };
    dispatch(fetchAvailableNumbers(params));
  }, [dispatch, searchValue, filterValues]);

  const { availableNumbers } = useSelector((state: RootState) => state.phoneNumbers);

  const availableNumbersColumns = [
    { key: "index", label: "ID" },
    { key: "phoneNumber", label: "Phone number" },
    { key: "friendlyName", label: "Friendly name" },
    { key: "capabilities", label: "Capabilities" },
    { key: "isoCountry", label: "Country" },
    { key: "region", label: "Region" },
    { key: "locality", label: "Locality" },
  ];

  const getCapabilityColor = (capability: string) => {
    switch (capability) {
      case "Calls":
        return "bg-blue-100 text-blue-800";
      case "SMS":
        return "bg-green-100 text-green-800";
      case "MMS":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };


  const refactoredAvailableNumbers = useMemo(() => {
    return availableNumbers?.numbers?.map((item: AvailableNumber, idx: number) => {
      // Transform capabilities object into array of enabled features
      const capabilitiesArray = item.capabilities
        ? Object.entries(item.capabilities)
          .filter(([_, enabled]) => enabled === true)
          .map(([capability]) => capability)
        : [];

      return {
        ...item,
        id: item.phoneNumber, // Add id property required by TableItem
        index: String(idx + 1).padStart(3, "0"),
        capabilities: !capabilitiesArray.length ? (
          "--"
        ) : (
          <div className="flex gap-1">
            {capabilitiesArray.map((cap: string, i: number) => (
              <span
                key={i}
                className={`px-2 py-1 rounded-full text-xs font-medium ${getCapabilityColor(
                  cap
                )}`}
              >
                {cap}
              </span>
            ))}
          </div>
        ),
      };
    });
  }, [availableNumbers]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      {/* Header */}
      <PageHeader>
        <div className="flex items-center gap-3 py-2.5">
          <h2 className="text-lg font-medium dark:text-white">
            Add New Number
          </h2>
        </div>
      </PageHeader>

      {/* Main Content */}
      <div className="">
        {/* Right Side - Form */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          {/* Phone Number Section */}
          <div className="">
            <div className="flex justify-between items-center">
              <h4 className="text-base font-medium text-gray-900 dark:text-gray-100 mb-4">
                Available Numbers
              </h4>
              <div className="flex items-center gap-4">
                {/* {isSearchOpen ? (
                  <div className="flex items-center bg-primary-50 dark:bg-primary-900/20 rounded-full pr-2">
                    <input
                      type="text"
                      placeholder="Search..."
                      className="h-12 px-4 bg-transparent border-none focus:ring-0 focus:outline-none text-gray-700 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                    />
                    <button
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSearchValue("");
                      }}
                      className="text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                      <X size={20} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsSearchOpen(true)}
                    className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-900/20 dark:hover:bg-primary-900/30 rounded-full w-12 h-12 p-0 flex justify-center items-center"
                  >
                    <Search size={20} />
                  </button>
                )} */}
                <button
                  onClick={() => setIsFilterModalOpen(true)}
                  className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-900/20 dark:hover:bg-primary-900/30 rounded-full w-12 h-12 p-0 flex justify-center items-center"
                >
                  <SlidersHorizontal size={20} />
                </button>
              </div>
            </div>

            {availableNumbers?.status === "loading" ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : availableNumbers?.error ? (
              <div className="text-center text-red-600 py-4">
                {typeof availableNumbers.error === 'string'
                  ? availableNumbers.error
                  : availableNumbers.error?.message || "Failed to fetch available numbers"}
              </div>
            ) : availableNumbers?.numbers?.length === 0 ? (
              <div className="text-center py-4">No Available Numbers</div>
            ) : (
              <Table
                data={refactoredAvailableNumbers}
                columns={availableNumbersColumns}
                showActions={true}
                type={"availableNumbers"}
              />
            )}
          </div>
        </div>
      </div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={handleFilterApply}
        selectedCountry={filterValues}
      />
    </div>
  );
}

export default AddNumber;
