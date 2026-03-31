import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import { CircleDollarSign } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useAddTransaction } from "@/lib/actions/transactions.actions";
import toast from "react-hot-toast";
import FinancialForm from "./FinancialForm";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

function AddNewFinancialRecord() {
    const navigate = useNavigate();
    const { id: owner } = useParams();

    const handleButtonClick = () => {
        navigate("new");
    };

    const { addTransaction, isPending } = useAddTransaction({ owner });
    const onSave = async (data: any) => {
        // console.log("new financial record data", data);
        try {
            await addTransaction(data);
            toast.success("transaction added successfully");
            navigate(-1);
        } catch (error) {
            showErrorToast("something went wrong");
            console.log(error);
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

export default AddNewFinancialRecord;