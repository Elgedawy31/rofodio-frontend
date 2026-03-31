import React from "react";
import { Input, Select, SelectItem, Switch, Textarea } from "@heroui/react";
import BaseCommand from "./BaseCommand";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";

const paymentMethods = [
  { value: "card", label: "Credit/Debit Card" },
  { value: "bank", label: "Bank Transfer" },
  { value: "wallet", label: "Digital Wallet" },
  { value: "cash", label: "Cash" },
  { value: "check", label: "Check" },
  { value: "other", label: "Other" },
];

const chargeTypes = [
  { value: "full", label: "Full Amount" },
  { value: "partial", label: "Partial Amount" },
  { value: "deposit", label: "Deposit" },
  { value: "installment", label: "Installment" },
];

function ChargeInvoiceContent({ metadata }: CommandComponentProps) {
  const [paymentMethod, setPaymentMethod] = React.useState((metadata.paymentMethod as string) || "card");
  const [chargeType, setChargeType] = React.useState((metadata.chargeType as string) || "full");
  const [sendReceipt, setSendReceipt] = React.useState<boolean>(Boolean(metadata.sendReceipt ?? true));
  const [savePaymentMethod, setSavePaymentMethod] = React.useState<boolean>(
    Boolean(metadata.savePaymentMethod ?? false)
  );

  // Update hidden inputs
  React.useEffect(() => {
    const receiptInput = document.querySelector('input[name="sendReceipt"]') as HTMLInputElement;
    const saveMethodInput = document.querySelector('input[name="savePaymentMethod"]') as HTMLInputElement;

    if (receiptInput) {
      receiptInput.value = String(sendReceipt);
    }
    if (saveMethodInput) {
      saveMethodInput.value = String(savePaymentMethod);
    }
  }, [sendReceipt, savePaymentMethod]);

  return (
    <div className="space-y-4">
      <Input
        name="invoiceId"
        label="Invoice ID"
        placeholder="Enter invoice ID"
        defaultValue={metadata.invoiceId as string}
        isRequired
      />

      <Select
        name="chargeType"
        label="Charge Type"
        placeholder="Select charge type"
        defaultSelectedKeys={[chargeType]}
        onChange={(e) => setChargeType(e.target.value)}>
        {chargeTypes.map((type) => (
          <SelectItem key={type.value} value={type.value}>
            {type.label}
          </SelectItem>
        ))}
      </Select>

      {chargeType !== "full" && (
        <Input
          name="amount"
          type="number"
          label="Amount"
          placeholder="Enter amount to charge"
          defaultValue={metadata.amount as string}
          startContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">$</span>
            </div>
          }
          isRequired
        />
      )}

      <Select
        name="paymentMethod"
        label="Payment Method"
        placeholder="Select payment method"
        defaultSelectedKeys={[paymentMethod]}
        onChange={(e) => setPaymentMethod(e.target.value)}>
        {paymentMethods.map((method) => (
          <SelectItem key={method.value} value={method.value}>
            {method.label}
          </SelectItem>
        ))}
      </Select>

      {paymentMethod === "other" && (
        <Input
          name="otherPaymentMethod"
          label="Other Payment Method"
          placeholder="Enter payment method"
          defaultValue={metadata.otherPaymentMethod as string}
          isRequired
        />
      )}

      <div className="flex justify-between items-center">
        <label className="text-sm font-medium">Send Receipt</label>
        <Switch isSelected={sendReceipt} onValueChange={setSendReceipt} size="sm">
          {sendReceipt ? "Yes" : "No"}
        </Switch>
        <input type="hidden" name="sendReceipt" value={String(sendReceipt)} />
      </div>

      <div className="flex justify-between items-center">
        <label className="text-sm font-medium">Save Payment Method</label>
        <Switch isSelected={savePaymentMethod} onValueChange={setSavePaymentMethod} size="sm">
          {savePaymentMethod ? "Yes" : "No"}
        </Switch>
        <input type="hidden" name="savePaymentMethod" value={String(savePaymentMethod)} />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">Additional Details</label>
        <div className="space-y-3">
          <Input
            name="reference"
            label="Reference (Optional)"
            placeholder="Enter payment reference"
            defaultValue={metadata.reference as string}
          />
          <Textarea
            name="notes"
            label="Notes (Optional)"
            placeholder="Enter payment notes"
            defaultValue={metadata.notes as string}
            minRows={2}
          />
          <Input
            name="receiptEmail"
            type="email"
            label="Receipt Email (Optional)"
            placeholder="Enter email for receipt"
            defaultValue={metadata.receiptEmail as string}
          />
        </div>
      </div>
    </div>
  );
}

const ChargeInvoice = (props: CommandComponentProps) => (
  <BaseCommand {...props}>
    <ChargeInvoiceContent {...props} />
  </BaseCommand>
);

export default ChargeInvoice;
