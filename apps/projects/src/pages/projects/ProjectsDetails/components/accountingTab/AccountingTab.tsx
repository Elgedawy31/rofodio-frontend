import TabHeader from "@rofodio/ui/tab-header";
import { useNavigate, useParams } from "react-router-dom";
import NoDataMsg from "@rofodio/ui/no-data";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import TransactionsCard from "@/components/client/Transactions/TransactionsCard";
import { useProject } from "@/lib/actions/projects.actions";

const FinacialTab: React.FC = () => {
  const { id } = useParams<string>();
  const navigate = useNavigate();
  const { data: projectData, isPending: isLoadingProject } = useProject(
    id || ""
  );
  return (
    <main className="space-y-6 mt-4">
      <TabHeader
        title="Transaction Summary"
        showFilters={false}
        buttonProps={{
          label: "Add Transaction",
          onClick: () => navigate("financial-record/new"),
        }}
      />

      <section className="grid  grid-cols-1 gap-3">
        {isLoadingProject && <LoadingSpinner />}
        {!isLoadingProject && !projectData?.data?.accounting && <NoDataMsg />}
        {!isLoadingProject && projectData?.data?.accounting && (
          <TransactionsCard accounting={projectData?.data?.accounting} />
        )}
      </section>
    </main>
  );
};

export default FinacialTab;
