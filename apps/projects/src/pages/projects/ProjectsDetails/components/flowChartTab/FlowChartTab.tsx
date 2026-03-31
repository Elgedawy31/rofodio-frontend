import { useRef } from "react";
import FlowChartCard from "./components/FlowChartCard";
import { useDisclosure } from "@heroui/react";
import AddModal from "@rofodio/ui/add-modal";
import { Workflow } from "lucide-react";
import TabHeader from "@rofodio/ui/tab-header";
import { AddMediaFormRef } from "../mediatab/components/AddMedia";
import { useProject, useUpdateProject } from "@/lib/actions/projects.actions";
import { useParams, useNavigate } from "react-router-dom";
import NoDataMsg from "@rofodio/ui/no-data";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import toast from "react-hot-toast";
import { queryClient } from "@/lib/react-query";
import { useUploadDocument } from "@/lib/actions/upload.actions";
import { mainPath } from "@/types/constants";

const FlowChartTab = () => {
  const formRef = useRef<AddMediaFormRef>(null);
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const { uploadDocument, isPending: isUploading } = useUploadDocument();

  const { data: project } = useProject(id || "");
  const { updateProject, isPending: isUpdating } = useUpdateProject(id || "");


  // Filter only flowchart documents
  const flowCharts = project?.data?.documents?.filter(
    (doc) =>
      (doc.type?.toLowerCase() === "html" ||
        (doc.name && doc.name.toLowerCase().includes("flowchart")) ||
        (doc.title && doc.title.toLowerCase().includes("flowchart"))) &&
      doc._id !== undefined
  );

  // Create new flowchart
  const handleCreateFlowChart = () => {
    navigate(`${mainPath}/flowChart`, {
      state: {
        projectId: id,
      },
    });
  };

  return (
    <main className="space-y-6 mt-4">
      <TabHeader
        title="Flow Charts"
        showFilters={false}
        buttonProps={{
          label: "Add Flowchart",
          onClick: handleCreateFlowChart,
        }}
      />
      {(!project?.data?.flowCharts ||
        project?.data?.flowCharts.length === 0) && (
          <NoDataMsg
            icon={Workflow}
            title="No Flowcharts Available"
            message="Get started by adding your first flowchart"
          />
        )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6 max-h-72 overflow-auto pr-2">
        {project?.data?.flowCharts?.map((file) => (
          <div className="" key={file._id || `flowchart-${file.url}`}>
            <FlowChartCard file={file} />
          </div>
        ))}
      </div>
    </main>
  );
};

export default FlowChartTab;
