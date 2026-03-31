import { forwardRef, useImperativeHandle } from "react";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import UniTextInput from "@rofodio/ui/uni-text-input"
import { MemberInput, MemberSchema } from "@/lib/schemas/member.schema";
import NoDataMsg from "@rofodio/ui/no-data";

type JobMemberFormProps = {
  teamMemberOptions: { value: string; label: string }[];
  onSave: (data: { teamMember: string }) => void;
};

export interface JobMemberFormRef {
  submitForm: () => void;
}

const JobMemberForm = forwardRef<JobMemberFormRef, JobMemberFormProps>(
  ({ onSave, teamMemberOptions }, ref) => {
    // prepare for integration
    const { handleSubmit, control } = useForm<MemberInput>({
      resolver: zodResolver(MemberSchema),
      defaultValues: { teamMember: "" },
    });

    const onSubmit = (data: { teamMember: string }) => {
      onSave?.(data);
    };

    // Expose the submit method to the parent component
    useImperativeHandle(ref, () => ({
      submitForm: () => {
        handleSubmit(onSubmit)();
      },
    }));
    if (teamMemberOptions.length === 0)
      return <NoDataMsg message="All team members already included" />;
    return (
      <>
        <form>
          <Controller
            name="teamMember"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <UniTextInput
                label="Team Member"
                labelPlacement="outside"
                type="select"
                options={teamMemberOptions}
                placeholder="Select team member"
                isInvalid={!!error}
                errorMessage={error?.message}
                {...field}
              />
            )}
          />
        </form>
      </>
    );
  }
);

export default JobMemberForm;
