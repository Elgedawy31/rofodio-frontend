import UniTextInput from "@rofodio/ui/uni-text-input"
import {
  locationSchema,
  type LocationFormData,
} from "@/lib/schemas/location.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/button";
import { Checkbox } from "@heroui/react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";
const DAYS_OF_WEEK: DayOfWeek[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];
import CardContainer from "@rofodio/ui/card-container";

const categories = [
  { label: "Residential", value: "residential" },
  { label: "Commercial", value: "commercial" },
  { label: "Industrial", value: "industrial" },
  { label: "Retail", value: "retail" },
  { label: "Warehouse", value: "warehouse" },
  { label: "Office", value: "office" },
];

import { sc } from "@rofodio/types/productivity-constants";
import { useGetContacts } from "@/lib/actions/contacts.actions";
import { useSearchParams } from "react-router-dom";
import ScrollToTop from "@/components/client/ScrollToTop/ScrollToTop";

type StateKey = keyof typeof sc;

const states = Object.keys(sc).map((state) => ({
  label: state,
  value: state,
}));

function LocationForm({
  onSave,
  values,
  isLoading,
}: {
  onSave: (data: LocationFormData) => void;
  values?: LocationFormData;
  isLoading?: boolean;
}) {
  const [searchParams] = useSearchParams();
  const owner = searchParams.get("owner");

  const [cities, setCities] = useState<Array<{ label: string; value: string }>>(
    []
  );
  const { data: contactsData } = useGetContacts({});

  const [contactsOptions, setContactsOptions] = useState<any>([]);
  const form = useForm<LocationFormData>({
    resolver: zodResolver(locationSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      name: values?.name || "",
      owner: values?.owner || "",
      type: values?.type || "warehouse",
      address: {
        line1: values?.address?.line1 || "",
        line2: values?.address?.line2 || "",
        country: "USA",
        city: values?.address?.city || "",
        state: values?.address?.state || "",
        zipCode: values?.address?.zipCode || "",
      },
      accessInstructions: values?.accessInstructions || "",
      workingHours: values?.workingHours || {
        monday: { open: "00:00", close: "23:59", closed: false },
        tuesday: { open: "00:00", close: "23:59", closed: false },
        wednesday: { open: "00:00", close: "23:59", closed: false },
        thursday: { open: "00:00", close: "23:59", closed: false },
        friday: { open: "00:00", close: "23:59", closed: false },
        saturday: { open: "00:00", close: "23:59", closed: false },
        sunday: { open: "00:00", close: "23:59", closed: false },
      },
      parkingAvailability: values?.parkingAvailability || false,
    },
  });

  const selectedState = form.watch("address.state");

  useEffect(() => {
    if (selectedState) {
      const cities = sc[selectedState as StateKey] || [];
      setCities(
        cities.map((city) => ({
          label: city,
          value: city,
        }))
      );
    } else {
      setCities([]);
      form.setValue("address.city", "");
    }
  }, [selectedState, form.setValue]);

  const handleSubmit = (data: LocationFormData) => {
    onSave?.(data);
  };

  const handleError = (errors: any) => {
    console.error("Form Errors:", errors);
  };

  useEffect(() => {
    if (contactsData) {
      setContactsOptions(
        contactsData.data?.map((category) => ({
          label: category ? `${category?.name?.first} ${category?.name?.last}` : "-",
          value: category?._id || "-",
        }))
      );
    }
  }, [contactsData]);

  useEffect(() => {
    if (owner) {
      form.setValue("owner", owner);
    }
  }, [owner]);

  return (
    <div>
      <ScrollToTop />
      <form
        onSubmit={form.handleSubmit(handleSubmit, handleError)}
        className="space-y-6"
      >
        <div>
          <h1 className="font-semibold mb-2 text-xl ">Basic Information</h1>
          <CardContainer className=" shadow-sm">
            <div className="space-y-8">
              <Controller
                name="owner"
                control={form.control}
                render={({ field }) => (
                  <UniTextInput
                    type="select"
                    label="Owner"
                    placeholder="Owner"
                    labelPlacement="outside"
                    isRequired
                    isInvalid={!!form.formState.errors.owner}
                    errorMessage={form.formState.errors.owner?.message}
                    options={contactsOptions}
                    value={field.value}
                    onChange={field.onChange}
                    isDisabled={owner || values?.owner ? true : false}
                  />
                )}
              />
              <UniTextInput
                labelPlacement="outside"
                type="text"
                label="Location Name"
                placeholder="Name"
                isRequired
                isInvalid={!!form.formState.errors.name}
                errorMessage={form.formState.errors.name?.message}
                {...form.register("name")}
              />
              <Controller
                name="type"
                control={form.control}
                render={({ field }) => (
                  <UniTextInput
                    type="select"
                    label="Type"
                    placeholder="Type"
                    labelPlacement="outside"
                    isRequired
                    isInvalid={!!form.formState.errors.type}
                    errorMessage={form.formState.errors.type?.message}
                    options={categories}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          </CardContainer>
        </div>
        <div>
          <h1 className="font-semibold mb-2 text-xl ">Address Information</h1>
          <CardContainer className=" shadow-sm">
            <div className="space-y-4">
              <div className=" grid grid-cols-2 gap-6">
                <UniTextInput
                  labelPlacement="outside"
                  type="text"
                  label="Address Line 1"
                  placeholder="Address Line 1"
                  isRequired
                  isInvalid={!!form.formState.errors.address?.line1}
                  errorMessage={form.formState.errors.address?.line1?.message}
                  {...form.register("address.line1")}
                />
                <UniTextInput
                  labelPlacement="outside"
                  type="text"
                  label="Address Line 2"
                  placeholder="Address Line 2 (Optional)"
                  isInvalid={!!form.formState.errors.address?.line2}
                  errorMessage={form.formState.errors.address?.line2?.message}
                  {...form.register("address.line2")}
                />
                <UniTextInput
                  labelPlacement="outside"
                  type="text"
                  label="country"
                  required
                  disabled
                  placeholder="country"
                  value={"USA"}
                  isRequired
                  isInvalid={!!form.formState.errors.address?.country}
                  errorMessage={form.formState.errors.address?.country?.message}
                  {...form.register("address.country")}
                />
                <UniTextInput
                  labelPlacement="outside"
                  type="text"
                  label="Zid Code"
                  placeholder="Zid Code"
                  isRequired
                  isInvalid={!!form.formState.errors.address?.zipCode}
                  errorMessage={form.formState.errors.address?.zipCode?.message}
                  {...form.register("address.zipCode")}
                />
              </div>

              <div className="grid grid-cols-2 gap-6   ">
                <div className="col-span-1">
                  <Controller
                    name="address.state"
                    control={form.control}
                    render={({ field, fieldState: { error } }) => (
                      <UniTextInput
                        type="autocomplete"
                        label="State"
                        placeholder="Select state"
                        options={states}
                        labelPlacement="outside"
                        isRequired
                        isInvalid={!!error}
                        errorMessage={error?.message}
                        onChange={field.onChange}
                        selectedKey={field.value}
                      />
                    )}
                  />
                </div>
                <div className="col-span-1">
                  <Controller
                    name="address.city"
                    control={form.control}
                    render={({ field, fieldState: { error } }) => (
                      <UniTextInput
                        type="autocomplete"
                        label="City"
                        placeholder="Select state first"
                        options={cities}
                        labelPlacement="outside"
                        isDisabled={!form.watch("address.state")}
                        isRequired
                        isInvalid={!!error}
                        errorMessage={error?.message}
                        onChange={field.onChange}
                        selectedKey={field.value}
                      />
                    )}
                  />
                </div>
              </div>
            </div>
          </CardContainer>
        </div>
        <div>
          <h1 className="font-semibold mb-2 text-xl ">Site Access</h1>
          <CardContainer className=" shadow-sm">
            <div className="space-y-8">
              <UniTextInput
                labelPlacement="outside"
                type="textarea"
                label="Access Instructions"
                placeholder="Milestone Access Instructions"
                isInvalid={!!form.formState.errors.accessInstructions}
                errorMessage={form.formState.errors.accessInstructions?.message}
                minRows={5}
                {...form.register("accessInstructions")}
              />
              <div className="space-y-4">
                <h2 className="text-lg font-medium">Working Hours</h2>
                <div className="overflow-x-auto">
                  <div className="min-w-[600px] space-y-4 pb-2">
                    {DAYS_OF_WEEK.map((day) => (
                      <div
                        key={day}
                        className="grid grid-cols-12 items-center gap-8"
                      >
                        <div className="col-span-2 font-medium capitalize text-sm md:text-base lg:text-lg">
                          {day}
                        </div>
                        <div className="col-span-2">
                          <Controller
                            name={`workingHours.${day}.closed` as const}
                            control={form.control}
                            render={({ field: { value, onChange } }) => (
                              <Checkbox
                                isSelected={value}
                                onValueChange={onChange}
                              >
                                Closed
                              </Checkbox>
                            )}
                          />
                        </div>
                        {!form.watch(`workingHours.${day}.closed`) && (
                          <>
                            <div className="col-span-4">
                              <Controller
                                name={`workingHours.${day}.open` as const}
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                  <UniTextInput
                                    // @ts-ignore
                                    type="time"
                                    labelPlacement="outside-left"
                                    label="Open"
                                    value={value}
                                    onChange={onChange}
                                  />
                                )}
                              />
                            </div>
                            <div className="col-span-4">
                              <Controller
                                name={`workingHours.${day}.close` as const}
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                  <UniTextInput
                                    // @ts-ignore
                                    type="time"
                                    labelPlacement="outside-left"
                                    label="Close"
                                    value={value}
                                    onChange={onChange}
                                  />
                                )}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <Controller
                name="parkingAvailability"
                control={form.control}
                render={({ field: { onChange, value } }) => (
                  <Checkbox isSelected={value} onValueChange={onChange}>
                    Parking Availability
                  </Checkbox>
                )}
              />
            </div>
          </CardContainer>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-8">
          <Button
            color="primary"
            type="submit"
            isLoading={isLoading || form.formState.isSubmitting}
          >
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}

export default LocationForm;