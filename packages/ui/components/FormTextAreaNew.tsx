import React, { memo, forwardRef, TextareaHTMLAttributes } from "react";

interface FormTextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    id: string;
    label: string;
    error?: string;
    row?: number;
}

const FormTextArea = forwardRef<HTMLTextAreaElement, FormTextAreaProps>(({ 
    id, 
    label, 
    error, 
    row = 4, 
    ...rest 
}, ref) => {
    return (
        <div>
            <label className="block text-sm font-medium mb-1" htmlFor={id}>
                {label} {rest.required && <span className="text-red-500">*</span>}
            </label>
            <textarea 
                id={id} 
                ref={ref}
                className={`form-textarea w-full px-2 py-1 ${error && 'border-red-300'}`} 
                rows={row} 
                {...rest}
            />
            {error ? <div className='text-xs mt-1 text-red-500'>{error}</div> : null}
        </div>
    )
});

FormTextArea.displayName = 'FormTextArea';
export default memo(FormTextArea);