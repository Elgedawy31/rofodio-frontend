import React from "react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input"
import UniSkeleton from "@rofodio/ui/uni-skeleton";
import { Radio, RadioGroup, Switch } from "@heroui/react";
import { getUsers } from "@/lib/actions/users.actions";
import { useProFormUpdate } from "@/hooks/useProcedureForm";
import { logger } from "@/utils/logger";
import axiosInstance from "@/lib/axios";


// Create a stable version of the metadata to prevent unnecessary rerenders
const useStableMetadata = (metadata: Record<string, unknown>) => {
    const metadataRef = React.useRef(metadata);

    // Only update the ref if the metadata has actually changed
    React.useEffect(() => {
        if (JSON.stringify(metadataRef.current) !== JSON.stringify(metadata)) {
            metadataRef.current = metadata;
        }
    }, [metadata]);

    return metadataRef.current;
};

export default function AssignRepresentative({
    metadata,
    onSave,
    index,
    nodeId,
    nodePath,
}: CommandComponentProps) {
    // Use a stable reference to metadata to prevent unnecessary rerenders
    const stableMetadata = useStableMetadata(metadata);
    const { control, watch, setValue, getValues, formState: { errors } } = useFormContext();
    console.log({ errors })

    // Reference to track if the component has been initialized
    const hasInitializedRef = React.useRef(false);

    // State for departments and positions
    const [departments, setDepartments] = React.useState<any[]>([]);
    const [positions, setPositions] = React.useState<any[]>([]);
    const [isLoadingDepartments, setIsLoadingDepartments] = React.useState(false);
    const [isLoadingPositions, setIsLoadingPositions] = React.useState(false);

    // Simple state for select fields
    const [userValue, setUserValue] = React.useState("");
    const [userInValue, setUserInValue] = React.useState("");
    const [userInOptions, setUserInOptions] = React.useState<any[]>([]);
    const skeletonHeight = "40px";

    // Fetch departments and positions
    React.useEffect(() => {
        const fetchDepartments = async () => {
            setIsLoadingDepartments(true);
            try {
                const response = await axiosInstance.get(`${import.meta.env.VITE_API_BASE_URL}/departments`);
                const departmentsData = response.data;

                // Transform data to the required format
                const formattedDepartments = departmentsData.map((dept: any) => ({
                    value: dept._id,
                    label: dept.name,
                    obj: { _id: dept._id, name: dept.name }
                }));

                setDepartments(formattedDepartments);
            } catch (error) {
                console.error("Error fetching departments:", error);
                // Fallback to empty array
                setDepartments([]);
            } finally {
                setIsLoadingDepartments(false);
            }
        };

        const fetchPositions = async () => {
            setIsLoadingPositions(true);
            try {
                const response = await axiosInstance.get(`${import.meta.env.VITE_API_BASE_URL}/positions`);
                const positionsData = response.data;

                // Transform data to the required format
                const formattedPositions = positionsData.map((pos: any) => ({
                    value: pos.id,
                    label: pos.name,
                    obj: { _id: pos.id, name: pos.name }
                }));

                setPositions(formattedPositions);
            } catch (error) {
                console.error("Error fetching positions:", error);
                // Fallback to empty array
                setPositions([]);
            } finally {
                setIsLoadingPositions(false);
            }
        };

        fetchDepartments();
        fetchPositions();
    }, []);
    console.log({ positions, departments })
    // Create memoized options to prevent unnecessary rerenders
    const departmentOptions = React.useMemo(() => departments, [departments]);
    const positionOptions = React.useMemo(() => positions, [positions]);

    // Add a ref to track if the robin round effect has already run
    const robinRoundEffectRanRef = React.useRef(false);

    // Add a ref to track the previous robin round value to prevent unnecessary effect runs
    const prevRobinRoundRef = React.useRef<boolean | undefined>(undefined);

    // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
    const baseMetadataPath = nodePath
        ? `${nodePath}.metadata`
        : `actions.${index}.metadata`;

    // Cast setValue and getValues to the expected types for dynamic paths
    const setValueTyped = setValue as any;
    const getValuesTyped = getValues as any;

    // Use the form update hook for consistent metadata handling
    const { handleSelectChange, immediateFlushUpdates } = useProFormUpdate({
        index,
        stableMetadata,
        onSave,
        setValue: setValueTyped,
        getValues: getValuesTyped,
        basePath: baseMetadataPath,
    });

    // Helper to update metadata through onSave
    const updateMetadata = (fieldName: string, value: any) => {
        const newMetadata = { ...metadata, [fieldName]: value };
        onSave(newMetadata);
    };

    // Fetch users data
    const { data: usersData, isPending: isPendingUsers } = getUsers({
        page: 1,
        limit: 1000,
    });

    // Form field values - optimize memoization
    const watchedSelectedUserFrom = watch(`${baseMetadataPath}.selectedUserFrom`);
    const selectedUserFrom = React.useMemo(() => {
        return watchedSelectedUserFrom;
    }, [watchedSelectedUserFrom]);

    // Filter users based on selected department or position
    const userOptions = React.useMemo(() => {
        if (!usersData?.data) return [];

        let filteredUsers = usersData.data;

        // Filter users based on selected department or position
        if (userInValue && selectedUserFrom) {
            // Find the selected department or position object
            const selectedOption = userInOptions.find(opt => opt.value === userInValue);

            if (selectedOption && selectedUserFrom === "department") {
                // Filter users by department name
                filteredUsers = usersData.data.filter(user =>
                    user.department?.name === selectedOption.obj.name
                );
            } else if (selectedOption && selectedUserFrom === "position") {
                // Filter users by job title (position)
                filteredUsers = usersData.data.filter(user => {
                    // Handle jobTitle as it might be an array of strings
                    const userJobTitles = (user as any).jobTitle;
                    return userJobTitles && Array.isArray(userJobTitles) &&
                        userJobTitles.includes(selectedOption.obj.name);
                });
            }
        }

        return filteredUsers.map((user) => ({
            value: user.id,
            label: user.fullName,
            obj: user,
        }));
    }, [usersData?.data, userInValue, selectedUserFrom, userInOptions]);

    // Initialize component with metadata (only once per node)
    React.useEffect(() => {
        if (!stableMetadata || hasInitializedRef.current) return;

        logger.log(
            `Initializing AssignRepresentative for node ${nodeId} with metadata:`,
            stableMetadata
        );

        // Initialize form fields from metadata
        setValueTyped(
            `${baseMetadataPath}.selectedUserFrom`,
            stableMetadata.selectedUserFrom,
            { shouldDirty: true }
        );

        setValueTyped(
            `${baseMetadataPath}.robinRound`,
            stableMetadata.robinRound || false,
            { shouldDirty: true }
        );

        // Set user values if available in metadata
        if ((stableMetadata.user as any)?._id) {
            setUserValue((stableMetadata.user as any)._id);
            setValueTyped(`${baseMetadataPath}.representativeUser`, stableMetadata.representativeUser, {
                shouldDirty: true,
            });
        } else {
            setUserValue("");
        }

        if ((stableMetadata.userIn as any)?._id) {
            setUserInValue((stableMetadata.userIn as any)._id);
            setValueTyped(`${baseMetadataPath}.userIn`, stableMetadata.userIn, {
                shouldDirty: true,
            });
        } else {
            setUserInValue("");
        }

        // Store nodeId in metadata
        if (nodeId) {
            setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, {
                shouldDirty: true,
            });
        }

        // Mark as initialized
        hasInitializedRef.current = true;
    }, [stableMetadata, setValueTyped, baseMetadataPath, nodeId]);

    // Reset initialization flag when component unmounts or nodeId changes
    React.useEffect(() => {
        return () => {
            logger.log(`Resetting initialization for node ${nodeId}`);
            hasInitializedRef.current = false;
            // Save any pending updates
            immediateFlushUpdates();
        };
    }, [nodeId, immediateFlushUpdates]);

    // Get robinRound value directly without watch to avoid unnecessary rerenders
    // Also track it with a ref to ensure UI updates correctly
    const formValues = getValuesTyped();
    const metadataValues = formValues?.[baseMetadataPath] || {};
    const robinRoundFromForm = Boolean(metadataValues.robinRound);

    // Use a state to ensure the UI updates when robin round changes
    const [robinRound, setRobinRound] = React.useState(robinRoundFromForm);

    // Update the state when the form value changes
    React.useEffect(() => {
        setRobinRound(robinRoundFromForm);
    }, [robinRoundFromForm]);

    // Update userInOptions based on selectedUserFrom without console logs
    React.useEffect(() => {
        if (selectedUserFrom) {
            const newUserInOptions =
                selectedUserFrom === "department" ? departmentOptions : positionOptions;
            setUserInOptions(newUserInOptions);
        }
    }, [selectedUserFrom, departmentOptions, positionOptions]);

    // Completely redesigned effect for robin round to prevent rerender issues
    React.useEffect(() => {
        // Skip if no change in robin round value
        if (prevRobinRoundRef.current === robinRound) {
            return;
        }

        // Update the previous value ref
        prevRobinRoundRef.current = robinRound;

        // Only run the auto-select logic when robin round is first enabled
        if (robinRound &&
            userInValue &&
            userOptions &&
            userOptions.length > 0 &&
            !robinRoundEffectRanRef.current) {

            // Mark that we've run this effect for the current robin round state
            robinRoundEffectRanRef.current = true;

            // Get the first user
            const firstUser = userOptions[0];

            // Use a timeout to ensure this runs after the current render cycle
            setTimeout(() => {
                // Batch these updates
                setUserValue(firstUser.value);
                setValueTyped(`${baseMetadataPath}.representativeUser`, firstUser.obj, {
                    shouldDirty: true,
                });
                handleSelectChange("representativeUser", firstUser.obj);

                // Flush updates after a small delay to avoid interference with other UI interactions
                setTimeout(() => {
                    immediateFlushUpdates();
                }, 50);
            }, 0);
        } else if (!robinRound) {
            // Reset the effect ran flag when robin round is disabled
            robinRoundEffectRanRef.current = false;
        }
    }, [
        robinRound,
        userInValue,
        userOptions,
        setValueTyped,
        baseMetadataPath,
        handleSelectChange,
        immediateFlushUpdates,
    ]);

    if (!baseMetadataPath) return null;

    return (
        <div className="space-y-4">
            <Controller
                name={`${baseMetadataPath}.selectedUserFrom`}
                control={control}
                // defaultValue="department"
                render={({ field }) => (
                    <RadioGroup
                        label="Select user from"
                        value={field.value}
                        onValueChange={(value) => {
                            field.onChange(value);
                            updateMetadata("selectedUserFrom", value);

                            // Reset user selection
                            setUserInValue("");
                            setUserValue("");
                            setValueTyped(`${baseMetadataPath}.userIn`, null, {
                                shouldDirty: true,
                            });
                            setValueTyped(`${baseMetadataPath}.representativeUser`, null, {
                                shouldDirty: true,
                            });
                            handleSelectChange("userIn", null);
                            handleSelectChange("representativeUser", null);
                            immediateFlushUpdates();
                        }}
                        orientation="horizontal"
                    >
                        <Radio value="department">Department</Radio>
                        <Radio value="position">Position</Radio>
                    </RadioGroup>
                )}
            />

            <Controller
                name={`${baseMetadataPath}.userIn`}
                control={control}
                rules={{ required: "Please fill out this field." }}
                render={({ field, fieldState }) => (
                    <UniTextInput
                        type="select"
                        aria-label="Type"
                        label={
                            selectedUserFrom === "department" ? "Department" : "Position"
                        }
                        placeholder={`Select ${selectedUserFrom || "Position"}`}
                        isRequired
                        isDisabled={!selectedUserFrom || isLoadingDepartments || isLoadingPositions}
                        options={userInOptions}
                        value={userInValue}
                        isInvalid={fieldState.invalid}
                        isLoading={selectedUserFrom === "department" ? isLoadingDepartments : isLoadingPositions}
                        errorMessage={fieldState.error?.message || "Please fill out this field."}
                        onChange={(e) => {
                            const value = e.target.value as string;
                            setUserInValue(value);
                            field.onChange(value);

                            // Find and save userIn object
                            const option = userInOptions.find(
                                (opt) => opt.value === value
                            )?.obj;
                            if (option) {
                                setValueTyped(`${baseMetadataPath}.userIn`, option, {
                                    shouldDirty: true,
                                });
                                handleSelectChange("userIn", option);
                                immediateFlushUpdates();
                            }

                            // Force validation update
                            setTimeout(() => {
                                // Trigger validation by dispatching a change event on the form
                                try {
                                    const formElement = document.querySelector('form');
                                    if (formElement) {
                                        const event = new Event('change', { bubbles: true });
                                        formElement.dispatchEvent(event);
                                    }
                                } catch (error) {
                                    console.error('Error dispatching change event:', error);
                                }
                            }, 0);
                        }}
                    />
                )}
            />
            {
                userOptions.length > 0 &&
                <Controller
                    name={`${baseMetadataPath}.robinRound`}
                    control={control}
                    defaultValue={false}
                    render={({ field }) => (
                        <Switch
                            isSelected={field.value}
                            isDisabled={!selectedUserFrom}
                            onValueChange={(value) => {
                                // Only proceed if the value is actually changing
                                if (value !== field.value) {
                                    // Reset the effect ran flag to ensure the effect runs again if needed
                                    robinRoundEffectRanRef.current = false;

                                    // Update our local state immediately for UI responsiveness
                                    setRobinRound(value);

                                    // Use a timeout to ensure this runs outside the current render cycle
                                    setTimeout(() => {
                                        // Batch these updates to reduce rerenders
                                        field.onChange(value);
                                        setValueTyped(`${baseMetadataPath}.robinRound`, value, {
                                            shouldDirty: true,
                                        });
                                        handleSelectChange("robinRound", value);

                                        // Don't call immediateFlushUpdates here - let the effect handle it
                                    }, 0);
                                }
                            }}
                        >
                            Assign automatically "Robin round"
                        </Switch>
                    )}
                />
            }

            {!isPendingUsers && userOptions && userOptions.length > 0 ? (
                <Controller
                    name={`${baseMetadataPath}.representativeUser`}
                    control={control}
                    rules={{ required: "Please fill out this field." }}
                    render={({ field, fieldState }) => (
                        <UniTextInput
                            type="select"
                            aria-label="User"
                            label="User"
                            placeholder="Select User"
                            options={userOptions}
                            isRequired
                            isDisabled={!userInValue || robinRound}
                            value={userValue}
                            isInvalid={fieldState.invalid}
                            errorMessage={fieldState.error?.message || "Please fill out this field."}
                            onChange={(e) => {
                                const value = e.target.value as string;
                                setUserValue(value);
                                field.onChange(value);

                                // Find and save user object
                                const option = userOptions.find(
                                    (opt) => opt.value === value
                                )?.obj;
                                if (option) {
                                    setValueTyped(`${baseMetadataPath}.representativeUser`, option.id, {
                                        shouldDirty: true,
                                    });
                                    handleSelectChange("representativeUser", option.id);
                                    immediateFlushUpdates();
                                }

                                // Force validation update
                                setTimeout(() => {
                                    // Trigger validation by dispatching a change event on the form
                                    try {
                                        const formElement = document.querySelector('form');
                                        if (formElement) {
                                            const event = new Event('change', { bubbles: true });
                                            formElement.dispatchEvent(event);
                                        }
                                    } catch (error) {
                                        console.error('Error dispatching change event:', error);
                                    }
                                }, 0);
                            }}
                        />
                    )}
                />
            ) : (
                usersData?.data && usersData?.data.length > 0 ? <div className="text-red-600 py-2 capitalize text-sm">no users related to the selected record</div> : <UniSkeleton height={skeletonHeight} />
            )}
        </div>
    );
}
