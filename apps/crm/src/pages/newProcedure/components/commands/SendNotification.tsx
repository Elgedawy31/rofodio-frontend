import React from "react";
import { Select, SelectItem, Switch } from "@heroui/react";
import BaseCommand from "./BaseCommand";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext } from "react-hook-form";
import { type ProcedureSchema } from "@/lib/schemas/procedure.schema";
import InputWithParams from "@/components/client/Inputs/InputWithParams";

const notificationTypes = [
  { value: "info", label: "Information" },
  { value: "success", label: "Success" },
  { value: "warning", label: "Warning" },
  { value: "error", label: "Error" },
];

const notificationChannels = [
  { value: "app", label: "In-App" },
  { value: "desktop", label: "Desktop" },
  { value: "mobile", label: "Mobile Push" },
  { value: "all", label: "All Channels" },
];

function SendNotificationContent({ index, metadata, onSave }: CommandComponentProps) {
  const { setValue } = useFormContext<ProcedureSchema>();

  // Initialize state from metadata
  const [type, setType] = React.useState((metadata.type as string) || "info");
  const [channel, setChannel] = React.useState((metadata.channel as string) || "app");
  const [requireAction, setRequireAction] = React.useState<boolean>(Boolean(metadata.requireAction ?? false));
  const [persistent, setPersistent] = React.useState<boolean>(Boolean(metadata.persistent ?? false));

  // Update form values when state changes
  React.useEffect(() => {
    if (typeof index !== "number") return;

    // Create updated metadata
    const updatedMetadata = {
      ...metadata,
      type,
      channel,
      requireAction,
      persistent,
    };

    // Update form values
    setValue(`actions.${index}.metadata.type`, type, { shouldDirty: true });
    setValue(`actions.${index}.metadata.channel`, channel, { shouldDirty: true });
    setValue(`actions.${index}.metadata.requireAction`, requireAction, { shouldDirty: true });
    setValue(`actions.${index}.metadata.persistent`, persistent, { shouldDirty: true });

    // Call onSave to update the parent component
    onSave(updatedMetadata);
  }, [type, channel, requireAction, persistent, index, setValue, metadata, onSave]);

  // Handle input changes
  const handleInputChange = (name: string, value: string) => {
    if (typeof index !== "number") return;

    // Update form value
    setValue(`actions.${index}.metadata.${name}`, value, { shouldDirty: true });

    // Update metadata
    const updatedMetadata = {
      ...metadata,
      [name]: value,
    };

    // Call onSave to update the parent component
    onSave(updatedMetadata);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Select
          name="type"
          label="Notification Type"
          placeholder="Select type"
          selectedKeys={[type]}
          onChange={(e) => setType(e.target.value)}>
          {notificationTypes.map((t) => (
            <SelectItem key={t.value} value={t.value}>
              {t.label}
            </SelectItem>
          ))}
        </Select>

        <Select
          name="channel"
          label="Delivery Channel"
          placeholder="Select channel"
          selectedKeys={[channel]}
          onChange={(e) => setChannel(e.target.value)}>
          {notificationChannels.map((c) => (
            <SelectItem key={c.value} value={c.value}>
              {c.label}
            </SelectItem>
          ))}
        </Select>
      </div>

      <InputWithParams
        type="text"
        label="Title"
        placeholder="Enter notification title"
        value={(metadata.title as string) || ""}
        onChange={(value) => handleInputChange("title", value)}
        isRequired
      />

      <InputWithParams
        type="textarea"
        label="Message"
        placeholder="Enter notification message"
        value={(metadata.message as string) || ""}
        onChange={(value) => handleInputChange("message", value)}
        minRows={3}
        isRequired
      />

      <div className="flex justify-between items-center">
        <label className="text-sm font-medium">Require User Action</label>
        <Switch isSelected={requireAction} onValueChange={(checked) => setRequireAction(checked)} size="sm">
          {requireAction ? "Yes" : "No"}
        </Switch>
      </div>

      <div className="flex justify-between items-center">
        <label className="text-sm font-medium">Persistent Notification</label>
        <Switch isSelected={persistent} onValueChange={(checked) => setPersistent(checked)} size="sm">
          {persistent ? "Yes" : "No"}
        </Switch>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">Additional Options</label>
        <div className="space-y-3">
          <InputWithParams
            type="text"
            label="Icon URL (Optional)"
            placeholder="Enter icon URL"
            value={(metadata.icon as string) || ""}
            onChange={(value) => handleInputChange("icon", value)}
          />
          <InputWithParams
            type="text"
            label="Action URL (Optional)"
            placeholder="Enter URL to open when clicked"
            value={(metadata.action as string) || ""}
            onChange={(value) => handleInputChange("action", value)}
          />
          <InputWithParams
            type="datetime-local"
            label="Expires At (Optional)"
            placeholder="Select expiration time"
            value={(metadata.expiresAt as string) || ""}
            onChange={(value) => handleInputChange("expiresAt", value)}
          />
          <InputWithParams
            type="text"
            label="Group ID (Optional)"
            placeholder="Enter group ID to bundle notifications"
            value={(metadata.group as string) || ""}
            onChange={(value) => handleInputChange("group", value)}
          />
        </div>
      </div>
    </div>
  );
}

const SendNotification = (props: CommandComponentProps) => (
  <BaseCommand {...props}>
    <SendNotificationContent {...props} />
  </BaseCommand>
);

export default SendNotification;
