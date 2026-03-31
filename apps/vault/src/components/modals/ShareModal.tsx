import UniModal from "@/components/modals/UniModal";
import {
  Input,
  Avatar,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
  Checkbox,
} from "@heroui/react";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const roleEnum = z.enum(["viewer", "editor"]);
const accessTypeEnum = z.enum(["restricted", "anyone", "internal"]);

const schema = z
  .object({
    peopleWithRoles: z
      .array(z.object({ name: z.string(), role: roleEnum }))
      .optional(),
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
    except: z.string().optional(),
    allowEdit: z.boolean().optional(),
    allowDownload: z.boolean().optional(),
    accessType: accessTypeEnum,
    generalRole: roleEnum.optional(),
  })
  .refine(
    (data) =>
      data.accessType !== "restricted" || (!!data.password && !!data.confirmPassword),
    {
      message: "Password fields are required for restricted access",
      path: ["password"],
    }
  )
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FormValues) => void;
  data?: Partial<FormValues>;
}

const roles = ["viewer", "editor"] as const;
const peopleOptions = [
  "John Doe",
  "Jane Smith",
  "Marketing Team",
  "Sales Team",
  "Event A",
  "Event B",
];

function ShareModal({ isOpen, onClose, onSave, data }: ShareModalProps) {
  const [accessType, setAccessType] = useState<FormValues["accessType"]>(
    data?.accessType ?? "restricted"
  );
  const [generalRole, setGeneralRole] = useState<FormValues["generalRole"]>(
    data?.generalRole ?? "viewer"
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      peopleWithRoles: data?.peopleWithRoles ?? [],
      password: data?.password ?? "",
      confirmPassword: data?.confirmPassword ?? "",
      except: data?.except ?? "",
      allowEdit: data?.allowEdit ?? false,
      allowDownload: data?.allowDownload ?? false,
      accessType: data?.accessType ?? "restricted",
      generalRole: data?.generalRole ?? "viewer",
    },
  });

  const accessLabelMap = {
    restricted: "Restricted",
    anyone: "Anyone with the link",
    internal: "Internal to the Organization",
  };

  const accessDescriptionMap = {
    restricted: "Only people with access can open with the link",
    anyone: "Anyone with the link can view",
    internal: "Anyone on the Internet with the link can view",
  };

  const onSubmit = (formData: FormValues) => {
    onSave({ ...formData, generalRole });
  };

  return (
    <UniModal
      isOpen={isOpen}
      onClose={onClose}
      title="Share"
      onSave={handleSubmit(onSubmit)}
      saveButtonText="Done"
      cancelButtonText="Copy Link"
      isLoading={false}
      className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-4">
          {/* People selector */}
          <Controller
            control={control}
            name="peopleWithRoles"
            render={({ field: { value = [], onChange } }) => {
              const selectedNames = value.map((p) => p.name);
              return (
                <>
                  <Dropdown>
                    <DropdownTrigger>
                      <Button variant="bordered" className="w-full justify-between text-black dark:text-gray-300">
                        {value.length > 0 ? selectedNames.join(", ") : "Add People, Groups, Events"}
                        <ChevronDown size={16} />
                      </Button>
                    </DropdownTrigger>
                    <DropdownMenu
                      disallowEmptySelection={false}
                      selectionMode="multiple"
                      selectedKeys={new Set(selectedNames)}
                      onSelectionChange={(keys) => {
                        const newSelected = Array.from(keys) as string[];
                        const updated = newSelected.map((name) => {
                          const existing = value.find((p) => p.name === name);
                          return existing ?? { name, role: "viewer" as const };
                        });
                        onChange(updated);
                      }}
                    >
                      {peopleOptions.map((option) => (
                        <DropdownItem key={option} className="text-black dark:text-gray-300">{option}</DropdownItem>
                      ))}
                    </DropdownMenu>
                  </Dropdown>

                  <div>
                    <h1 className="text-sm font-semibold text-black dark:text-gray-300 pb-2">People With Access</h1>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-4">
                        <Avatar name="M" className="text-black dark:text-gray-300 bg-[#EBF3FF] dark:bg-gray-600" />
                        <div>
                          <h4 className="text-sm font-semibold text-black dark:text-gray-300">Manar Ahmed</h4>
                          <h5 className="text-xs text-black dark:text-gray-300">manar.ahmed@devgloballlc.com</h5>
                        </div>
                      </div>
                      <span className="text-black dark:text-gray-300 text-xs">Owner</span>
                    </div>
                  </div>
                  {/* Display selected people with role selector */}
                  <div className="mt-4 space-y-2">
                    {value.map(({ name, role }, i) => (
                      <div
                        key={name}
                        className="flex rounded-lg justify-between items-center border-2 border-gray-300 text-sm py-1 px-4"
                      >
                        <span className="text-black dark:text-gray-300">{name}</span>
                        <Dropdown>
                          <DropdownTrigger>
                            <Button size="sm" variant="light" radius="sm" className="flex items-center gap-1 text-black dark:text-gray-300">
                              {role.charAt(0).toUpperCase() + role.slice(1)}
                              <ChevronDown size={14} />
                            </Button>
                          </DropdownTrigger>
                          <DropdownMenu
                            selectionMode="single"
                            selectedKeys={new Set([role])}
                            onSelectionChange={(keys) => {
                              const newRole = Array.from(keys)[0] as "viewer" | "editor";
                              const newValue = [...value];
                              newValue[i] = { name, role: newRole };
                              onChange(newValue);
                            }}
                          >
                            {roles.map((r) => (
                              <DropdownItem key={r} className="text-black dark:text-gray-300">
                                {r.charAt(0).toUpperCase() + r.slice(1)}
                              </DropdownItem>
                            ))}
                          </DropdownMenu>
                        </Dropdown>
                      </div>
                    ))}
                  </div>
                </>
              );
            }}
          />

          {/* General Access */}
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold pb-2 text-black dark:text-gray-300">General Access</span>
            <div className="flex gap-2 items-start">
              <Avatar name="M" className="bg-[#EBF3FF] dark:bg-gray-600 " />
              <div>
                <Controller
                  control={control}
                  name="accessType"
                  render={({ field: { value, onChange } }) => (
                    <Dropdown>
                      <DropdownTrigger>
                        <Button variant="light" className="text-sm font-semibold text-black dark:text-gray-300">
                          {accessLabelMap[value]}
                          <ChevronDown size={16} />
                        </Button>
                      </DropdownTrigger>
                      <DropdownMenu
                        selectionMode="single"
                        selectedKeys={new Set([value])}
                        onSelectionChange={(keys) => {
                          const key = Array.from(keys)[0] as "restricted" | "anyone" | "internal";
                          onChange(key);
                          setAccessType(key);
                        }}
                      >
                        <DropdownItem key="restricted" className="text-black dark:text-gray-300">Restricted</DropdownItem>
                        <DropdownItem key="anyone" className="text-black dark:text-gray-300">Anyone with the link</DropdownItem>
                        <DropdownItem key="internal" className="text-black dark:text-gray-300">Internal</DropdownItem>
                      </DropdownMenu>
                    </Dropdown>
                  )}
                />
                <span className="text-xs text-black dark:text-gray-300">{accessDescriptionMap[accessType]}</span>
              </div>

              {(accessType === "anyone" || accessType === "internal") && (
                <Dropdown>
                  <DropdownTrigger>
                    <Button variant="bordered" size="sm" className="text-black dark:text-gray-300">
                      {generalRole.charAt(0).toUpperCase() + generalRole.slice(1)}
                      <ChevronDown size={14} />
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    selectionMode="single"
                    onSelectionChange={(keys) => {
                      setGeneralRole(Array.from(keys)[0] as "viewer" | "editor");
                    }}
                  >
                    <DropdownItem key="viewer" className="text-black dark:text-gray-300">Viewer</DropdownItem>
                    <DropdownItem key="editor" className="text-black dark:text-gray-300">Editor</DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              )}
            </div>
          </div>

          {/* Conditional Password Fields */}
          {accessType === "restricted" && (
            <>
              <Controller
                control={control}
                name="password"
                render={({ field }) => (
                  <Input
                    {...field}
                    type="password"
                    variant="bordered"
                    className="text-black dark:text-gray-300 border-gray-300 dark:border-gray-400"
                    placeholder="Write any password"
                    isInvalid={!!errors.password}
                    errorMessage={errors.password?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field }) => (
                  <Input
                    {...field}
                    type="password"
                    variant="bordered"
                    placeholder="Confirm password"
                    className="text-black dark:text-gray-300 border-gray-300 dark:border-gray-400"
                    isInvalid={!!errors.confirmPassword}
                    errorMessage={errors.confirmPassword?.message}
                  />
                )}
              />
            </>
          )}

          {/* Settings */}
          {(accessType === "anyone" || accessType === "internal") && (
            <>
              <Controller
                control={control}
                name="allowEdit"
                render={({ field: { value, onChange, ...rest } }) => (
                  <Checkbox
                    {...rest}
                    isSelected={!!value}
                    onValueChange={onChange}
                    className="text-black dark:text-gray-200"
                  >
                    Editors can change permissions and share
                  </Checkbox>
                )}
              />
              <Controller
                control={control}
                name="allowDownload"
                render={({ field: { value, onChange, ...rest } }) => (
                  <Checkbox
                    {...rest}
                    isSelected={!!value}
                    onValueChange={onChange}
                    className="text-black dark:text-gray-200"
                  >
                    Viewers and commenters can see the option to download, print, and copy
                  </Checkbox>
                )}
              />
            </>
          )}

          {/* Except (only internal) */}
          {accessType === "internal" && (
            <Controller
              control={control}
              name="except"
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="Except: People, Groups, or Events"
                  variant="bordered"
                  className="text-black dark:text-gray-300"
                />
              )}
            />
          )}
        </div>
      </form>
    </UniModal>
  );
}

export default ShareModal;