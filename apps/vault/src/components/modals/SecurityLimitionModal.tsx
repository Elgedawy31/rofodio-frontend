import { useState } from "react";
import UniModal from "@/components/modals/UniModal";
import { RadioGroup, Radio, Checkbox } from "@heroui/react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import ExpertaionAccessModal from "./ExpertationAccessModal";

interface SecurityLimitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FormValues) => void;
}

const schema = z.object({
  accessLevels: z.array(z.string()).min(1, "At least one access level must be selected"),
  externalSharing: z.enum(["allowed", "blocked"], {
    required_error: "Please select a sharing option",
  }),
  expiration: z.enum(["7-days", "14-days", "21-days", "specific"], {
    required_error: "Please select an expiration option",
  }),
  expirationData: z.any().optional(), // Add this to store the expiration data
});

type FormValues = z.infer<typeof schema>;

function SecurityLimitionModal({ isOpen, onClose, onSave }: SecurityLimitionModalProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      accessLevels: ["restricted"],
      externalSharing: "allowed",
      expiration: "7-days",
    },
  });

  const [isExpirationModalOpen, setExpirationModalOpen] = useState(false);

  // Only open modal if not already open
  const handleExpirationRadioChange = (val: string, onChange: (v: string) => void) => {
    onChange(val);
    if (val === "specific" && !isExpirationModalOpen) {
      setExpirationModalOpen(true);
    }
  };

  const onSubmit = (data: FormValues) => {
    onSave(data);
  };

  // Handle save from ExpertaionAccessModal
  const handleExpirationSave = (expData: any) => {
    setExpirationModalOpen(false);
    
    // Store the expiration data in the form
    const expirationData = {
      ...expData,
      // Add any additional processing if needed
    };
    
    // Store this data to be returned when the form is submitted
    // Using setValue with "expirationData" as any to bypass TypeScript error
    (setValue as any)("expirationData", expirationData);
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <UniModal
          isOpen={isOpen}
          onClose={onClose}
          title="Security Limition"
          onSave={handleSubmit(onSubmit)}
          saveButtonText="Done"
          cancelButtonText="Cancel"
          isLoading={false}
          size='2xl'
        >
          <div className="flex flex-col gap-4">
            {/* Access Level Section */}
            <div className="flex flex-col space-y-1">
              <h1 className="font-medium">Access Level</h1>
              <Controller
                control={control}
                name="accessLevels"
                render={({ field: { value, onChange } }) => (
                  <>
                    <Checkbox
                      value="restricted"
                      isSelected={value.includes("restricted")}
                      onValueChange={(checked) => {
                        const updated = checked
                          ? [...value, "restricted"]
                          : value.filter((v) => v !== "restricted");
                        onChange(updated);
                      }}
                    >
                      Restricted
                    </Checkbox>
                    <Checkbox
                      value="anyone"
                      isSelected={value.includes("anyone")}
                      onValueChange={(checked) => {
                        const updated = checked
                          ? [...value, "anyone"]
                          : value.filter((v) => v !== "anyone");
                        onChange(updated);
                      }}
                    >
                      Anyone with the Link
                    </Checkbox>
                    <Checkbox
                      value="organization"
                      isSelected={value.includes("organization")}
                      onValueChange={(checked) => {
                        const updated = checked
                          ? [...value, "organization"]
                          : value.filter((v) => v !== "organization");
                        onChange(updated);
                      }}
                    >
                      Anyone in the Organization
                    </Checkbox>
                    {errors.accessLevels && (
                      <span className="text-red-500 text-sm">
                        {errors.accessLevels.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>

            {/* External Sharing Section */}
            <div className="flex flex-col space-y-2">
              <h1 className="font-medium">Sharing Outside the Organization</h1>
              <Controller
                control={control}
                name="externalSharing"
                render={({ field }) => (
                  <RadioGroup {...field}>
                    <Radio value="allowed">Allowed</Radio>
                    <Radio value="blocked">Blocked</Radio>
                  </RadioGroup>
                )}
              />
              {errors.externalSharing && (
                <span className="text-red-500 text-sm">
                  {errors.externalSharing.message}
                </span>
              )}
            </div>

            {/* Expiration Section */}
            <div className="flex flex-col space-y-2">
              <h1 className="font-medium">Expiration date on access</h1>
              <Controller
                control={control}
                name="expiration"
                render={({ field }) => (
                  <RadioGroup
                    {...field}
                    onValueChange={(val) => handleExpirationRadioChange(val, field.onChange)}
                  >
                    <Radio value="7-days">7 Days</Radio>
                    <Radio value="14-days">14 Days</Radio>
                    <Radio value="21-days">21 Days</Radio>
                    <Radio value="specific">Specific</Radio>
                  </RadioGroup>
                )}
              />
              {errors.expiration && (
                <span className="text-red-500 text-sm">
                  {errors.expiration.message}
                </span>
              )}
            </div>
          </div>
        </UniModal>
      </form>

      <ExpertaionAccessModal
        isOpen={isExpirationModalOpen}
        onClose={() => setExpirationModalOpen(false)}
        onSave={handleExpirationSave}
      />
    </>
  );
}

export default SecurityLimitionModal;
