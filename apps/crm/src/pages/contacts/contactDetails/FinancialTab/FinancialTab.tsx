import TabHeader from "@rofodio/ui/tab-header";
import FinancialsTabCard from "./components/FinancialTabCard";
import { useNavigate, useParams } from "react-router-dom";
import NoDataMsg from "@rofodio/ui/no-data";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { useGetContact } from "@/lib/actions/contacts.actions";

const FinacialTab: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { data: contactData, isPending: isLoadingContact } = useGetContact({
        id,
        enabled: !!id,
    });

    return (
        <main className="space-y-3">
            <TabHeader
                title="Transaction Summary"
                showFilters={false}
                buttonProps={{
                    label: "Add Transaction",
                    onClick: () => navigate("financial-record/new"),
                }}
            />

            <section className="grid grid-cols-1 gap-3">
                {isLoadingContact && <LoadingSpinner notScreenSize={true} />}
                {!isLoadingContact && !contactData?.data?.accounting && <NoDataMsg />}
                {!isLoadingContact && contactData?.data?.accounting && (
                    <FinancialsTabCard accounting={contactData?.data?.accounting} />
                )}
            </section>
        </main>
    );
};

export default FinacialTab;
