import { useRef, useState, useEffect } from "react";
import { Input, useDisclosure } from "@heroui/react";
import { ArrowUpDown, Search, SquarePen } from "lucide-react";
import HeaderSelect from "@rofodio/ui/header-select";
import CardContainer from "@rofodio/ui/card-container";
import Container from "@rofodio/ui/container";
import ContactCard from "./components/ContactCard";
import AddModal from "@rofodio/ui/add-modal";
import ContactForm, { ContactFormRef } from "./components/ContactForm";
import NoDataMsg from "@rofodio/ui/no-data";
import { useAddContact, useGetContacts } from "@/lib/actions/contacts.actions";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { contactInputs } from "@/lib/schemas/contactSchema";
import axios from "axios";
import toast from "react-hot-toast";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import UniPagination from "@rofodio/ui/uni-pagination";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

function Contacts() {
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const location = useLocation();
    const navigate = useNavigate();
    const formRef = useRef<ContactFormRef>(null);
    const [searchParams] = useSearchParams();
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [isExpanded, setIsExpanded] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [tempQuery, setTempQuery] = useState(""); // Temporary state for debouncing
    const [sortOrder, setSortOrder] = useState("desc");
    const [isLoading, setIsLoading] = useState(false);

    const contactType = searchParams.get("ty") || "";

    // Debounce logic
    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            setSearchQuery(tempQuery); // Update searchQuery after delay
        }, 700); // 700ms delay

        return () => clearTimeout(debounceTimer); // Clear timer on re-render
    }, [tempQuery]);

    // Handle search input focus and blur
    const handleClick = () => {
        setIsExpanded(true); // Expand the div when clicked
    };

    const handleBlur = () => {
        if (!tempQuery) setIsExpanded(false); // Collapse the div when input loses focus
    };

    const { addContact, isPending: isPendingAdd, isError, error } = useAddContact();

    const handleSubmitForm = () => {
        formRef.current?.submitForm();
    };

    const handleSave = async (data: contactInputs) => {
        await addContact(data);
        toast.success("Contact added successfully");
        onClose();
        // Remove search params from the URL
        const cleanUrl = location.pathname;
        navigate(cleanUrl, { replace: true });
        // } catch (error) {
        //     console.log(error);
        //     if (error instanceof Error) {
        //         if (axios.isAxiosError(error)) {
        //             showErrorToast(error.response?.data.message || "An unexpected error occurred");
        //         } else {
        //             showErrorToast(error.message);
        //         }
        //     } else {
        //         showErrorToast("An unexpected error occurred");
        //     }
        // }
    };


    const { data, isPending } = useGetContacts({
        page,
        limit,
        filter: contactType,
        searchQuery,
        sort: sortOrder,
    });

    const contactsData = data?.data;
    // console.log(contactsData);
    // const filteredContacts = contactsData?.sort((a, b) =>
    //   sortOrder === "asc"
    //     ? b.fullName.localeCompare(a.fullName)
    //     : a.fullName.localeCompare(b.fullName)
    // );

    // Track loading state changes
    useEffect(() => {
        const checkLoading = () => {
            if (formRef.current) {
                setIsLoading(formRef.current.isLoading);
            }
        };

        // Check immediately
        checkLoading();

        // Set up an interval to check loading state
        const interval = setInterval(checkLoading, 100);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (limit) setPage(1);
    }, [limit]);

    useEffect(() => {
        if (isError) {
            showErrorToast(error)
        }
    }, [isError]);

    return (
        <>
            <Container>
                <CardContainer>
                    {/* head section  */}
                    <HeaderSelect
                        noBack
                        title="Contacts"
                        icon={SquarePen}
                        buttonText="Add Contact"
                        className="!border-0 !border-b-2 border-slate-100 dark:border-slate-700/60 rounded-none dark:bg-transparent mt-0 pt-0"
                        onButtonClick={onOpen}
                    />

                    {/* filter  */}
                    <div className="flex items-center justify-end space-y-2 px-2 my-6">
                        <div className="flex gap-4">
                            <div
                                className={`flex items-center justify-center h-8 bg-[#EBF3FF] hover:bg-gray-200 cursor-pointer group transition-all duration-300 rounded-full ${isExpanded ? "w-48 md:w-64" : "w-8" // Dynamic width based on state
                                    }`}
                                onClick={handleClick}>
                                {isExpanded ? (
                                    // Input field when expanded
                                    <Input
                                        variant="bordered"
                                        type="text"
                                        placeholder="Search..."
                                        className="w-full bg-transparent outline-none border-none dark:text-black"
                                        autoFocus // Automatically focus the input when expanded
                                        onBlur={handleBlur} // Collapse when input loses focus
                                        startContent={<Search className="w-4 h-4 text-gray-600 transition-transform" />}
                                        value={tempQuery} // Use tempQuery instead of searchQuery
                                        onChange={(e) => setTempQuery(e.target.value)} // Update tempQuery
                                        classNames={{
                                            base: ["bg-transparent border-none", "hover:bg-transparent"],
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
                    {/* cards  */}
                    {isPending && <LoadingSpinner notScreenSize={true} />}
                    {contactsData && contactsData.length > 0 && !isPending && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[500px] overflow-auto pr-1 mb-3">
                            {contactsData?.map((contact) => (
                                <ContactCard contact={contact} key={contact._id} />
                            ))}
                        </div>
                    )}
                    {!isPending && contactsData?.length === 0 && <NoDataMsg />}
                    {data?.pagination?.totalPages && data?.pagination.totalPages >= 1 ? (
                        <UniPagination
                            paginationMeta={data?.pagination}
                            onPageChange={setPage}
                            onLimitChange={setLimit}
                            showLimitControl={true}
                            className="justify-between"
                        />
                    ) : null}
                </CardContainer>
            </Container>
            {/* modal  */}
            {isOpen && (
                <AddModal
                    isOpen={isOpen}
                    onClose={onClose}
                    onSave={handleSubmitForm}
                    title={`Add Contact`}
                    size="5xl"
                    cancelButtonText="Cancel"
                    isLoading={isPendingAdd || isLoading}>
                    <ContactForm ref={formRef} onSave={handleSave} />
                </AddModal>
            )}
        </>
    );
}

export default Contacts;