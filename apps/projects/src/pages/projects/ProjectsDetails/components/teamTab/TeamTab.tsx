import { Button } from "@heroui/button";
import MemberCard from "./components/MemberCard";
import avatar from "/avatar.jpg";
import { useNavigate, useParams } from "react-router-dom";
import TabHeader from "@rofodio/ui/tab-header";
import { useTeamMembers } from "@/lib/actions/teamMember.actions";
import { useEffect, useState } from "react";
import NoDataMsg from "@rofodio/ui/no-data";
import { Clipboard } from "lucide-react";
import { useProject } from "@/lib/actions/projects.actions";

function TeamTab() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: project } = useProject(id || "");
  const teamMembers = project ? project?.data?.teamMembers : [];
  return (
    <div className="space-y-8 mt-4">
      <TabHeader
        title="Team Members"
        showFilters={false}
        buttonProps={{
          label: "Add Member",
          onClick: () => navigate("team/members/new"),
        }}
      />
      {teamMembers?.length === 0 && (
        <NoDataMsg
          icon={Clipboard}
          title="No Members Available"
          message="Get started by adding your first team member"
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {teamMembers?.length > 0 &&
          teamMembers.map((member: any) => (
            <MemberCard
              key={member._id}
              id={member._id}
              name={`${member?.user?.name.first} ${member?.user?.name?.last}`}
              email={member?.user?.email}
              image={"/avatar.jpg"}
              position={member.position}
              status={
                member.accessLevel as
                | "limited_access"
                | "admin_access"
                | "standard_access"
              }
              documentsCount={member.documentsCount}
              notesData={member.notes}
            />
          ))}
      </div>
    </div>
  );
}

export default TeamTab;
