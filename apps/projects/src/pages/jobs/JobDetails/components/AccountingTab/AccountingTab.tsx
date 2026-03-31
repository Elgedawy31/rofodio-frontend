import TabHeader from "@rofodio/ui/tab-header";
import { useNavigate, useParams } from "react-router-dom";
import { useGetTransactions } from "@/lib/actions/transactions.actions";
import NoDataMsg from "@rofodio/ui/no-data";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import TransactionsCard from "@/components/client/Transactions/TransactionsCard";
import { useEffect, useState } from "react";
import UniPagination from "@rofodio/ui/uni-pagination";
import { useJob } from "@/lib/actions/jobs.actions";

const FinacialTab: React.FC = () => {
  const { jobId } = useParams<string>();
  const navigate = useNavigate();
  const { data: jobData, isPending: isLoadingJob } = useJob(jobId || "");

  return (
    <main className="space-y-3">
      <TabHeader
        title="Transaction Summary"
        showFilters={false}
        buttonProps={{
          label: "Add Transaction",
          onClick: () => navigate("financial-record-jobs/new"),
        }}
      />

      <section className="grid  grid-cols-1 gap-3">
        {isLoadingJob && <LoadingSpinner />}
        {!isLoadingJob && !jobData?.data?.accounting && <NoDataMsg />}
        {!isLoadingJob && jobData?.data?.accounting && (
          <TransactionsCard accounting={jobData?.data?.accounting} />
        )}
        {/* {transactionsData?.pagination?.totalPages &&
        transactionsData?.pagination.totalPages >= 1 ? (
          <UniPagination
            paginationMeta={transactionsData?.pagination}
            onPageChange={setPage}
            onLimitChange={setLimit}
            showLimitControl={true}
            className="justify-between"
          />
        ) : null} */}
      </section>
    </main>
  );
};

export default FinacialTab;
