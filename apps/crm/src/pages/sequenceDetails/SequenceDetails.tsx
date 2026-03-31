import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardBody, CardHeader, Button, Chip, Divider, Spinner, Progress } from "@heroui/react";
import { Trash2, ArrowLeft, Clock, CheckCircle, XCircle, User, Tag, Workflow, Activity, Calendar, TrendingUp } from "lucide-react";
import DeleteModal from "@rofodio/ui/del-modal";
import { useDeleteSequence, useGetSequenceById } from "@/lib/actions/sequences.actions";
import toast from "react-hot-toast";
import { formatRelativeTime } from "@/utils/date";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import Container from "@rofodio/ui/container";
import { getSequenceDisplayName } from "../automation/components/SequencesTable";

function SequenceDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const { data: sequenceData, isPending: isLoading, isError } = useGetSequenceById(id!, !!id);
    const { deleteSequence, isPending: isDeleting } = useDeleteSequence({ id });

    const handleDelete = async () => {
        if (!id) return;

        try {
            await deleteSequence({});
            toast.success("Sequence deleted successfully");
            navigate(`${mainPath}/automation`);
        } catch (error) {
            console.error("Error deleting sequence:", error);
            showErrorToast("Failed to delete sequence");
        } finally {
            setIsDeleteOpen(false);
        }
    };

    const handleBack = () => {
        navigate(`${mainPath}/automation?activeTab=sequences`);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <Spinner size="lg" />
            </div>
        );
    }

    if (isError || !sequenceData?.data) {
        return (
            <Card shadow="sm">
                <CardBody className="text-center py-8">
                    <p className="text-danger">Failed to load sequence details</p>
                    <Button
                        variant="light"
                        onPress={handleBack}
                        startContent={<ArrowLeft className="h-4 w-4" />}
                        className="mt-4"
                    >
                        Back to Automation
                    </Button>
                </CardBody>
            </Card>
        );
    }

    const sequence = sequenceData.data;
    const completedActions = sequence.actions.filter(action => action.completed).length;
    const totalActions = sequence.actions.length;
    const hasFailedActions = sequence.actions.some(action => action.success.state === false);

    return (
        <Container>
            <div className="space-y-8">
                {/* Classic Header with Modern Touches */}
                {/* <AutomationHeader title="Sequence Details" /> */}
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Button
                                    isIconOnly
                                    variant="light"
                                    className="hover:bg-gray-100 dark:hover:bg-gray-800"
                                    onPress={handleBack}
                                >
                                    <ArrowLeft className="h-5 w-5" />
                                </Button>
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                        Sequence Details
                                    </h1>
                                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                                        Monitor automation sequence execution
                                    </p>
                                </div>
                            </div>
                            <Button
                                color="danger"
                                variant="bordered"
                                startContent={<Trash2 className="h-4 w-4" />}
                                onPress={() => setIsDeleteOpen(true)}
                            >
                                Delete Sequence
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Sequence Info */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Entity Information */}
                        <Card className="shadow-sm border border-gray-200 dark:border-gray-700">
                            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                        <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Entity Information</h3>
                                </div>
                            </CardHeader>
                            <CardBody className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Entity Name</p>
                                        <p className="text-base font-semibold text-gray-900 dark:text-white">{getSequenceDisplayName(sequence)}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Entity Type</p>
                                        <Chip
                                            size="sm"
                                            variant="flat"
                                            color="primary"
                                            className="font-medium"
                                        >
                                            {sequence.entityRef}
                                        </Chip>
                                    </div>
                                    {sequence.entity.email && (
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</p>
                                            <p className="text-base font-medium text-gray-700 dark:text-gray-300">{sequence.entity.email}</p>
                                        </div>
                                    )}
                                    {sequence.entity.phone && (
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Phone</p>
                                            <p className="text-base font-medium text-gray-700 dark:text-gray-300">{sequence.entity.phone}</p>
                                        </div>
                                    )}
                                </div>
                            </CardBody>
                        </Card>

                        {/* Trigger Information */}
                        <Card className="shadow-sm border border-gray-200 dark:border-gray-700">
                            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                                        <Tag className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Trigger Information</h3>
                                </div>
                            </CardHeader>
                            <CardBody className="p-6 space-y-4">
                                <div className="flex items-center gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                                    <div
                                        className="w-4 h-4 rounded-full border border-gray-300 dark:border-gray-600"
                                        style={{ backgroundColor: sequence.trigger.color }}
                                    />
                                    <div className="flex-1">
                                        <p className="text-base font-semibold text-gray-900 dark:text-white">{sequence.trigger.name}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{sequence.triggerRef}</p>
                                    </div>
                                </div>
                                {sequence.trigger.description && (
                                    <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                                        <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{sequence.trigger.description}</p>
                                    </div>
                                )}
                            </CardBody>
                        </Card>

                        {/* Procedure Information */}
                        <Card className="shadow-sm border border-gray-200 dark:border-gray-700">
                            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                                        <Workflow className="h-4 w-4 text-green-600 dark:text-green-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Procedure Information</h3>
                                </div>
                            </CardHeader>
                            <CardBody className="p-6">
                                <div className="space-y-3">
                                    <h4 className="text-lg font-bold text-gray-900 dark:text-white">{sequence.procedure.name}</h4>
                                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{sequence.procedure.description}</p>
                                </div>
                            </CardBody>
                        </Card>

                        {/* Actions List */}
                        <Card className="shadow-sm border border-gray-200 dark:border-gray-700">
                            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                                        <Activity className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Actions Progress</h3>
                                </div>
                            </CardHeader>
                            <CardBody className="p-6">
                                <div className="space-y-3">
                                    {sequence.actions.map((action, index) => (
                                        <div key={action._id} className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/30 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <div className="flex-shrink-0">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${action.completed
                                                    ? action.success.state === false
                                                        ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                                        : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                                                    : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                                                    }`}>
                                                    {action.order}
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-base font-semibold text-gray-900 dark:text-white capitalize">
                                                    {action.command.replace(/_/g, ' ')}
                                                </h4>
                                                {action.success.message && (
                                                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{action.success.message}</p>
                                                )}
                                            </div>
                                            <div className="flex-shrink-0">
                                                {action.completed ? (
                                                    action.success.state === false ? (
                                                        <Chip
                                                            size="sm"
                                                            color="danger"
                                                            variant="flat"
                                                            startContent={<XCircle className="h-3 w-3" />}
                                                        >
                                                            Failed
                                                        </Chip>
                                                    ) : (
                                                        <Chip
                                                            size="sm"
                                                            color="success"
                                                            variant="flat"
                                                            startContent={<CheckCircle className="h-3 w-3" />}
                                                        >
                                                            Completed
                                                        </Chip>
                                                    )
                                                ) : (
                                                    <Chip
                                                        size="sm"
                                                        color="warning"
                                                        variant="flat"
                                                        startContent={<Clock className="h-3 w-3" />}
                                                    >
                                                        Pending
                                                    </Chip>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardBody>
                        </Card>
                    </div>

                    {/* Right Column - Summary */}
                    <div className="space-y-6">
                        {/* Progress Summary */}
                        <Card className="shadow-sm border border-gray-200 dark:border-gray-700">
                            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
                                        <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Progress Summary</h3>
                                </div>
                            </CardHeader>
                            <CardBody className="p-6 space-y-6">
                                {/* Progress Display */}
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                                        {completedActions}/{totalActions}
                                    </div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Actions Completed</p>
                                </div>

                                {/* Progress Bar */}
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Progress</span>
                                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                            {totalActions > 0 ? Math.round((completedActions / totalActions) * 100) : 0}%
                                        </span>
                                    </div>
                                    <Progress
                                        value={totalActions > 0 ? Math.round((completedActions / totalActions) * 100) : 0}
                                        color={hasFailedActions ? "danger" : completedActions === totalActions ? "success" : "warning"}
                                        className="w-full"
                                        size="md"
                                    />
                                </div>

                                <Divider />

                                {/* Status */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Status</span>
                                        <Chip
                                            size="sm"
                                            color={hasFailedActions ? "danger" : completedActions === totalActions ? "success" : "warning"}
                                            variant="flat"
                                        >
                                            {hasFailedActions ? "Failed" : completedActions === totalActions ? "Completed" : "In Progress"}
                                        </Chip>
                                    </div>

                                    {/* Statistics */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                                            <div className="text-center">
                                                <div className="text-lg font-bold text-green-600 dark:text-green-400">{completedActions}</div>
                                                <div className="text-xs text-green-600 dark:text-green-400 font-medium">Completed</div>
                                            </div>
                                        </div>
                                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                                            <div className="text-center">
                                                <div className="text-lg font-bold text-gray-600 dark:text-gray-400">{totalActions - completedActions}</div>
                                                <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">Remaining</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>

                        {/* Timeline */}
                        <Card className="shadow-sm border border-gray-200 dark:border-gray-700">
                            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                        <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Timeline</h3>
                                </div>
                            </CardHeader>
                            <CardBody className="p-6 space-y-4">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                                        <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Created</p>
                                            <p className="text-base font-semibold text-gray-900 dark:text-white">{formatRelativeTime(sequence.createdAt)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
                                        <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0"></div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Updated</p>
                                            <p className="text-base font-semibold text-gray-900 dark:text-white">{formatRelativeTime(sequence.updatedAt)}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    </div>
                </div>

                {/* Delete Modal */}
                <DeleteModal
                    isOpen={isDeleteOpen}
                    onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
                    onClose={() => setIsDeleteOpen(false)}
                    deleteHandler={handleDelete}
                    isPending={isDeleting}
                    deleteMessage={`Are you sure you want to delete the sequence for "${getSequenceDisplayName(sequence)}"? This action cannot be undone.`}
                />
            </div>
        </Container>
    );
}

export default SequenceDetails;