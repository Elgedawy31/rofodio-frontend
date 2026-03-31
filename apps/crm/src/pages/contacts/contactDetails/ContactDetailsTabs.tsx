import React, { useState, Suspense, useMemo, useCallback } from "react";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import UniTabs from "@rofodio/ui/uni-tabs";
import { getTabComponent, tabsConfig } from "./ContactDetailsConfig";
import useHandleQueryParams from "@/hooks/useHandleQueryParams";

function ContactDetailsTabs() {
    const { searchParams, updateQueryParam } = useHandleQueryParams();
    const activeTab = searchParams.get("activeTab");
    const [selectedTab, setSelectedTab] = useState(activeTab || "tab1");
    const [openNew, setOpenNew] = useState(false);

    const tabItems = useMemo(() => {
        return tabsConfig.map((tab) => ({
            id: tab.id,
            label: tab.label,
            content: (
                <Suspense
                    fallback={
                        <div className="flex justify-center items-center min-h-[200px]">
                            <LoadingSpinner notScreenSize={true} />
                        </div>
                    }
                >
                    {React.createElement(tab.component, { isNew: openNew })}
                </Suspense>
            ),
        }));
    }, [openNew]);

    const handleTabChange = useCallback((key: string) => {
        setSelectedTab(key);
        updateQueryParam("activeTab", key);
    }, []);
    const CurrentTabComponent = getTabComponent(selectedTab);

    // Sync the tab with the URL when the user navigates back/forward
    React.useEffect(() => {
        // This effect runs whenever the URL changes
        const currentTab = searchParams.get("activeTab") || "tab1";
        setSelectedTab(currentTab);
    }, [searchParams]);

    return (
        <div className="bg-white dark:bg-gray-800 p-5">
            <UniTabs
                items={tabItems}
                selectedKey={selectedTab}
                onSelectionChange={handleTabChange}
                onNewClick={() => setOpenNew(false)}
                variant="underlined"
                color="primary"
            />
            <div className="px-1 mt-4">
                {CurrentTabComponent && (
                    <Suspense
                        fallback={
                            <div className="flex justify-center items-center min-h-[200px]">
                                <LoadingSpinner notScreenSize={true} />
                            </div>
                        }
                    >
                        {React.createElement(CurrentTabComponent, { isNew: openNew })}
                    </Suspense>
                )}
            </div>
        </div>
    );
}

export default ContactDetailsTabs;
