import React, { useRef } from "react";
import { Input, InputProps, Textarea, TextAreaProps } from "@heroui/react";
import { ParamsList } from "@/components/flow/ParamsList";
import UniTxtEditor from "@rofodio/ui/uni-txt-editor";

type BaseProps = {
    value: string;
    onChange: (value: string) => void;
    label?: string;
    placeholder?: string;
    isRequired?: boolean;
    isInvalid?: boolean;
    errorMessage?: string;
    className?: string;
};

type TextInputProps = BaseProps & {
    type: "text" | "email" | "password" | "number" | "tel" | "url" | "search" | "datetime-local" | "editor";
    inputProps?: Omit<
        InputProps,
        "value" | "onChange" | "label" | "placeholder" | "isRequired" | "isInvalid" | "errorMessage"
    >;
};

type TextareaInputProps = BaseProps & {
    type: "textarea";
    minRows?: number;
    maxRows?: number;
    textareaProps?: Omit<
        TextAreaProps,
        "value" | "onChange" | "label" | "placeholder" | "isRequired" | "isInvalid" | "errorMessage" | "minRows" | "maxRows"
    >;
};

type InputWithParamsProps = TextInputProps | TextareaInputProps;
export type HandleSelectParamsProps = { param: string, editorContent?: string }

export default function InputWithParams(props: InputWithParamsProps) {
    const { value, onChange, label, placeholder, isRequired, isInvalid, errorMessage, className } = props;
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

    const handleParamSelect = ({ param, editorContent }: HandleSelectParamsProps) => {
        if (editorContent !== undefined) {
            // Append the param in a new <p> tag at the end
            const newVal = `${editorContent}<p style="text-align: left">${param}</p>`;
            onChange(newVal);
        }
        if (!inputRef.current) return;

        const input = inputRef.current;
        const start = input.selectionStart || 0;
        const end = input.selectionEnd || 0;
        const currentValue = input.value;
        const newValue = currentValue.substring(0, start) + param + currentValue.substring(end);

        // Update the value through the onChange handler
        // This will update both the React state and the form state
        onChange(newValue);

        // Restore focus and update cursor position after React has updated the DOM
        requestAnimationFrame(() => {
            if (!input) return;
            input.focus();

            // Wait for React to update the DOM with the new value
            requestAnimationFrame(() => {
                const newCursorPos = start + param.length;
                input.setSelectionRange(newCursorPos, newCursorPos);
            });
        });
    };

    if (props.type === "editor") {
        return (
            <div className={`relative ${className || ""}`}>
                <UniTxtEditor
                    content={value}
                    label="Email Content"
                    isRequired
                    features={{
                        formatting: true,
                        lists: true,
                        headings: true,
                        links: true,
                        mentions: false,
                        alignment: true,
                        code: true,
                        emojis: true,
                        images: true,
                    }}
                    onChange={(e) => onChange(e)}
                    portalContainer={null}
                />
                <div className="absolute right-2 bottom-2 z-20">
                    <ParamsList onSelect={(e) => handleParamSelect({ ...e, editorContent: value })} buttonClassName="bg-white shadow-sm opacity-80 hover:opacity-100" />
                </div>
            </div>
        );
    }
    if (props.type === "textarea") {
        const { minRows, maxRows, textareaProps } = props;
        return (
            <div className={`relative ${className || ""}`}>
                <Textarea
                    ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                    value={value}
                    label={label}
                    placeholder={placeholder}
                    isRequired={isRequired}
                    isInvalid={isInvalid}
                    errorMessage={errorMessage}
                    minRows={minRows}
                    maxRows={maxRows}
                    onChange={(e) => onChange(e.target.value)}
                    {...textareaProps}
                    classNames={{
                        // base: "pr-10",
                        ...(textareaProps?.classNames || {}),
                    }}
                />
                <div className="absolute right-2 top-2 z-20">
                    <ParamsList onSelect={handleParamSelect} buttonClassName="bg-white shadow-sm opacity-80 hover:opacity-100" />
                </div>
            </div>
        );
    }
    // @ts-ignore
    const { type, inputProps } = props;
    return (
        <div className={`relative ${className || ""}`}>
            <Input
                ref={inputRef as React.RefObject<HTMLInputElement>}
                type={type}
                value={value}
                label={label}
                placeholder={placeholder}
                isRequired={isRequired}
                isInvalid={isInvalid}
                errorMessage={errorMessage}
                onChange={(e) => onChange(e.target.value)}
                {...inputProps}
                classNames={{
                    // base: "pr-10",
                    ...(inputProps?.classNames || {}),
                }}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 z-20">
                <ParamsList onSelect={handleParamSelect} buttonClassName="opacity-50 hover:opacity-100" />
            </div>

        </div>
    );
}
