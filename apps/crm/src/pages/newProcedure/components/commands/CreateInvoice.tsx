import React from "react";
import { Input, Select, SelectItem, Switch, Textarea } from "@heroui/react";
import BaseCommand from "./BaseCommand";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";

const invoiceTypes = [
  { value: "service", label: "Service Invoice" },
  { value: "product", label: "Product Invoice" },
  { value: "subscription", label: "Subscription Invoice" },
  { value: "deposit", label: "Deposit Invoice" },
  { value: "custom", label: "Custom Invoice" },
];

const paymentTerms = [
  { value: "immediate", label: "Due Immediately" },
  { value: "net15", label: "Net 15 Days" },
  { value: "net30", label: "Net 30 Days" },
  { value: "net60", label: "Net 60 Days" },
  { value: "custom", label: "Custom Terms" },
];

const currencies = [
  { value: "USD", label: "US Dollar ($)" },
  { value: "EUR", label: "Euro (€)" },
  { value: "GBP", label: "British Pound (£)" },
  { value: "CAD", label: "Canadian Dollar (C$)" },
];

function CreateInvoiceContent({ metadata }: CommandComponentProps) {
  const [invoiceType, setInvoiceType] = React.useState((metadata.invoiceType as string) || "service");
  const [paymentTerm, setPaymentTerm] = React.useState((metadata.paymentTerm as string) || "immediate");
  const [currency, setCurrency] = React.useState((metadata.currency as string) || "USD");
  const [sendToCustomer, setSendToCustomer] = React.useState<boolean>(Boolean(metadata.sendToCustomer ?? true));

  // Update hidden input for send to customer setting
  React.useEffect(() => {
    const sendInput = document.querySelector('input[name="sendToCustomer"]') as HTMLInputElement;
    if (sendInput) {
      sendInput.value = String(sendToCustomer);
    }
  }, [sendToCustomer]);

  return (
    <div className="space-y-4">
      <Select
        name="invoiceType"
        label="Invoice Type"
        placeholder="Select invoice type"
        defaultSelectedKeys={[invoiceType]}
        onChange={(e) => setInvoiceType(e.target.value)}>
        {invoiceTypes.map((type) => (
          <SelectItem key={type.value} value={type.value}>
            {type.label}
          </SelectItem>
        ))}
      </Select>

      {invoiceType === "custom" && (
        <Input
          name="customType"
          label="Custom Invoice Type"
          placeholder="Enter custom invoice type"
          defaultValue={metadata.customType as string}
          isRequired
        />
      )}

      <div className="grid grid-cols-2 gap-4">
        <Input
          name="amount"
          type="number"
          label="Amount"
          placeholder="Enter amount"
          defaultValue={metadata.amount as string}
          startContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">$</span>
            </div>
          }
          isRequired
        />

        <Select
          name="currency"
          label="Currency"
          placeholder="Select currency"
          defaultSelectedKeys={[currency]}
          onChange={(e) => setCurrency(e.target.value)}>
          {currencies.map((curr) => (
            <SelectItem key={curr.value} value={curr.value}>
              {curr.label}
            </SelectItem>
          ))}
        </Select>
      </div>

      <Select
        name="paymentTerm"
        label="Payment Terms"
        placeholder="Select payment terms"
        defaultSelectedKeys={[paymentTerm]}
        onChange={(e) => setPaymentTerm(e.target.value)}>
        {paymentTerms.map((term) => (
          <SelectItem key={term.value} value={term.value}>
            {term.label}
          </SelectItem>
        ))}
      </Select>

      {paymentTerm === "custom" && (
        <Input
          name="customTerms"
          label="Custom Payment Terms"
          placeholder="Enter custom payment terms"
          defaultValue={metadata.customTerms as string}
          isRequired
        />
      )}

      <div className="flex justify-between items-center">
        <label className="text-sm font-medium">Send to Customer</label>
        <Switch isSelected={sendToCustomer} onValueChange={setSendToCustomer} size="sm">
          {sendToCustomer ? "Yes" : "No"}
        </Switch>
        <input type="hidden" name="sendToCustomer" value={String(sendToCustomer)} />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">Invoice Details</label>
        <div className="space-y-3">
          <Input
            name="customerRef"
            label="Customer Reference (Optional)"
            placeholder="Enter customer reference"
            defaultValue={metadata.customerRef as string}
          />
          <Input
            name="poNumber"
            label="PO Number (Optional)"
            placeholder="Enter PO number"
            defaultValue={metadata.poNumber as string}
          />
          <Textarea
            name="description"
            label="Description (Optional)"
            placeholder="Enter invoice description"
            defaultValue={metadata.description as string}
            minRows={2}
          />
          <Input
            name="dueDate"
            type="datetime-local"
            label="Due Date (Optional)"
            placeholder="Select due date"
            defaultValue={metadata.dueDate as string}
          />
          <Input
            name="notes"
            label="Notes (Optional)"
            placeholder="Enter additional notes"
            defaultValue={metadata.notes as string}
          />
        </div>
      </div>
    </div>
  );
}

const CreateInvoice = (props: CommandComponentProps) => (
  <BaseCommand {...props}>
    <CreateInvoiceContent {...props} />
  </BaseCommand>
);

export default CreateInvoice;
