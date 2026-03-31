import { useSearchParams } from "react-router-dom";

const useHandleQueryParams = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const updateQueryParam = (key: string, value: string) => {
    // Create a new URLSearchParams object based on the current query parameters
    const newSearchParams = new URLSearchParams(searchParams);

    // Update or add the new key-value pair
    newSearchParams.set(key, value);

    // Update the URL with the new query parameters
    setSearchParams(newSearchParams);
  };
  return {
    searchParams,
    updateQueryParam,
  };
};

export default useHandleQueryParams;
