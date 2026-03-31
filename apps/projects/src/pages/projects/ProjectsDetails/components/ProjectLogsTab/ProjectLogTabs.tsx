import ProjectLogsContent from "./components/ProjectLogsContent";
import TabHeader from "@rofodio/ui/tab-header";

function ProjectLogTab() {
  return (
    <div className="space-y-8 mt-6">
      <TabHeader title="Project Logs" showFilters={false} />
      <ProjectLogsContent />
    </div>
  );
}

export default ProjectLogTab;
