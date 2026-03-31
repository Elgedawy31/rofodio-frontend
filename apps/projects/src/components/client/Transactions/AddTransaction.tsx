import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import { CircleDollarSign } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useAddTransaction } from "@/lib/actions/transactions.actions";
import toast from "react-hot-toast";
import FinancialForm from "@/components/client/Forms/TransactionsForm/FinancialForm";
import axios from "axios";

function AddTransaction() {
    const { id, jobId } = useParams();
    const navigate = useNavigate();
    const handleButtonClick = () => {
        navigate("new");
    };

    const { addTransaction, isPending } = useAddTransaction({
        projectId: id,
        jobId,
    });
    const onSave = async (data: any) => {
        // console.log("new financial record data", data);
        try {
            await addTransaction(data);
            toast.success("transaction added successfully");
            navigate(-1);
        } catch (error) {
            console.error("Error creating transaction:", error);
            if (error instanceof axios.AxiosError) {
                toast.error(error.response?.data?.error);
            } else {
                toast.error("something went wrong");
                // toast.error("Failed to create transaction. Please try again.");
            }
        }
    };
    return (
        <Container>
            <HeaderSelect
                title="Add Financial Record"
                icon={CircleDollarSign}
                countSuffix=""
                buttonText=""
                onButtonClick={handleButtonClick}
            />

            <div className="w-full  ">
                <FinancialForm onSave={onSave} isLoading={isPending} />
            </div>
        </Container>
    );
}

export default AddTransaction;