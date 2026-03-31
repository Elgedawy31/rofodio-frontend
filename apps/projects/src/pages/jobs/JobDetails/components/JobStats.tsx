import JobTeamMembers from "./JobTeamMember";
import JobDocuments from "./JobDocuments";
import JobActivities from "./JobActivities";

function JobStats({ job }: any) {

    return (
        <div className="grid md:grid-cols-3 grid-cols-1 gap-4">
            <JobTeamMembers teamMembers={job?.teamMembers} teamManager={job?.teamManager} />
            <JobDocuments documents={job?.documents} />
            <JobActivities />
        </div>
    );
}

export default JobStats;
