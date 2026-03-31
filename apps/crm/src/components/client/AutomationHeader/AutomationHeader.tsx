import { Button } from "@heroui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

function AutomationHeader({ title }: { title: string }) {
    const navigate = useNavigate();
    return (
        <div className="flex items-center gap-6 pb-6 border-b  dark:border-slate-700/60">
            <Button
                variant="light"
                startContent={<ArrowLeft className="w-4 h-4" />}
                onPress={() => navigate(-1)}
                className="text-default-500 hover:text-default-900"
                size="sm"
            >
                Back
            </Button>
            <h1 className="text-xl font-semibold"> {title} </h1>
        </div>
    );
}

export default AutomationHeader;
