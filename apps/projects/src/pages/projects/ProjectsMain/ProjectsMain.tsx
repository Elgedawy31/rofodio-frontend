/* eslint-disable @typescript-eslint/no-unused-vars */
import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import { ArrowUpDown, FolderKanban, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CardContainer from "@rofodio/ui/card-container";
import ProjectCard from "./components/ProjectCard";
import { useEffect, useState } from "react";
import { Input } from "@heroui/input";
import { useProjects } from "@/lib/actions/projects.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import UniPagination from "@rofodio/ui/uni-pagination";
import NoDataMsg from "@rofodio/ui/no-data";

function ProjectsMain() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const [isExpanded, setIsExpanded] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [tempQuery, setTempQuery] = useState(""); // Temporary state for debouncing
    const [sortOrder, setSortOrder] = useState("asc");

    const { data: projectsData, isPending } = useProjects({
        page,
        limit,
        q: tempQuery,
        sort: sortOrder,
    });

    // Debounce logic
    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            setSearchQuery(tempQuery); // Update searchQuery after delay
        }, 700); // 700ms delay

        return () => clearTimeout(debounceTimer); // Clear timer on re-render
    }, [tempQuery]);
    // search
    const handleClick = () => {
        setIsExpanded(true); // Expand the div when clicked
    };

    const handleBlur = () => {
        if (!searchQuery) setIsExpanded(false); // Collapse the div when input loses focus
    };

    const handleButtonClick = () => {
        navigate("/productivity/projects/new");
    };

    useEffect(() => {
        if (limit) setPage(1);
    }, [limit]);
    return (
        <Container>
            <HeaderSelect
                noBack
                title="Projects"
                icon={FolderKanban}
                buttonText="Add Project"
                onButtonClick={handleButtonClick}
            />
            <CardContainer className=" space-y-6 ">
                <div className="sm:flex items-center justify-between gap-2">
                    <h1 className="font-medium text-2xl text-[#101010] leading-[28px] dark:text-white">
                        Total Projects {projectsData?.data?.length || 0}
                    </h1>
                    <div className="flex items-center justify-end space-y-2 px-2 my-6">
                        <div className="flex gap-4">
                            <div
                                className={`flex items-center justify-center h-8 bg-[#EBF3FF] hover:bg-gray-200 cursor-pointer group transition-all duration-300 rounded-full ${isExpanded ? "w-48 md:w-64" : "w-8" // Dynamic width based on state
                                    }`}
                                onClick={handleClick}
                            >
                                {isExpanded ? (
                                    // Input field when expanded
                                    <Input
                                        variant="bordered"
                                        type="text"
                                        placeholder="Search..."
                                        className="w-full bg-transparent outline-none border-none dark:text-black"
                                        autoFocus // Automatically focus the input when expanded
                                        onBlur={handleBlur} // Collapse when input loses focus
                                        startContent={
                                            <Search className="w-4 h-4 text-gray-600 transition-transform" />
                                        }
                                        value={tempQuery} // Use tempQuery instead of searchQuery
                                        onChange={(e) => setTempQuery(e.target.value)} // Update tempQuery
                                        classNames={{
                                            base: [
                                                "bg-transparent border-none",
                                                "hover:bg-transparent",
                                            ],
                                            inputWrapper: [
                                                "bg-transparent border-none",
                                                "group-data-[focus=true]:bg-transparent",
                                                "hover:bg-transparent",
                                                "shadow-none",
                                            ],
                                            input: ["bg-transparent"],
                                            innerWrapper: "bg-transparent",
                                        }}
                                    />
                                ) : (
                                    // Search icon when collapsed
                                    <Search className="w-4 h-4 text-gray-600 group-hover:scale-[1.1] transition-transform" />
                                )}
                            </div>
                            <div className="flex items-center justify-center w-8 h-8 bg-[#EBF3FF] hover:bg-gray-200 cursor-pointer group transition-colors rounded-full">
                                <ArrowUpDown
                                    className="w-4 h-4 text-gray-600 group-hover:scale-[1.1] transition-transform "
                                    onClick={() =>
                                        setSortOrder((prev) => {
                                            if (prev === "asc") {
                                                return "desc";
                                            } else return "asc";
                                        })
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {isPending ? (
                        <div className="col-span-full">
                            <LoadingSpinner />
                        </div>
                    ) : projectsData?.data && projectsData?.data.length > 0 ? (
                        projectsData?.data?.map((project) => (
                            <ProjectCard key={project._id} project={project} />
                        ))
                    ) : (
                        <div className="col-span-full">
                            <NoDataMsg />
                        </div>
                    )}
                </div>
                {projectsData?.pagination?.totalPages &&
                    projectsData?.pagination?.totalPages >= 1 ? (
                    <UniPagination
                        paginationMeta={projectsData?.pagination}
                        onPageChange={setPage}
                        onLimitChange={setLimit}
                        showLimitControl={true}
                        className="justify-between"
                    />
                ) : null}
            </CardContainer>
        </Container>
    );
}

export default ProjectsMain;
