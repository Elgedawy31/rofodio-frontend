import React, {
    useState,
    Suspense,
    useMemo,
    useCallback,
    useEffect,
} from "react";
import { Button } from "@heroui/button";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import {
    getTabComponent,
    tabsConfig,
} from "@/components/layouts/automation/tabs/tabsConfig";
import Container from "@rofodio/ui/container";
import UniTabs from "@rofodio/ui/uni-tabs";
import { useNavigate } from "react-router-dom";
import useHandleQueryParams from "@/hooks/useHandleQueryParams";
import { mainPath } from "@/types/constants";

function Automation() {
    const { searchParams, updateQueryParam } = useHandleQueryParams();
    const activeTab = searchParams.get("activeTab");

    const [selectedTab, setSelectedTab] = useState(activeTab || "procedure");
    const [openNew, setOpenNew] = useState(false);
    const [btnTxt, setBtnTxt] = useState("Procedure");
    const navigate = useNavigate();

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

    // Memoize handlers
    const handleTabChange = useCallback((key: string) => {
        setSelectedTab(key);
        updateQueryParam("activeTab", key);
    }, []);

    const CurrentTabComponent = getTabComponent(selectedTab);

    // Sync the tab with the URL when the user navigates back/forward
    React.useEffect(() => {
        // This effect runs whenever the URL changes
        const currentTab = searchParams.get("activeTab") || "procedure";
        setSelectedTab(currentTab);
    }, [searchParams]);

    useEffect(() => {
        switch (selectedTab) {
            case "procedures":
                setBtnTxt("Procedure");
                break;
            case "sequences":
                setBtnTxt("Sequences");
                break;

            case "tags":
                setBtnTxt("Tag");
                break;

            case "milestones":
                setBtnTxt("Milestone");
                break;

            case "status":
                setBtnTxt("Status");
                break;

            case "categories":
                setBtnTxt("Category");
                break;

            default:
                setBtnTxt("Procedure");
                break;
        }
    }, [selectedTab]);

    return (
        <Container>
            <div className="bg-white dark:bg-gray-800 p-5">
                <div className="flex justify-between ">
                    <UniTabs
                        items={tabItems}
                        selectedKey={selectedTab}
                        onSelectionChange={handleTabChange}
                        onNewClick={() => setOpenNew(false)}
                        variant="underlined"
                        color="primary"
                    />
                    {btnTxt !== "Sequences" && <Button
                        onPress={() =>
                            navigate(`${mainPath}/automation/${selectedTab}/new`)
                        }
                        className="mt-2"
                    >
                        New {btnTxt}
                    </Button>}
                </div>

                {/* Tab Content */}
                <div className="mt-4">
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
        </Container>
    );
}

export default Automation;
