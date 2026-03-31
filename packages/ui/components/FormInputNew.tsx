import React, { memo, forwardRef, InputHTMLAttributes } from "react";

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
    id: string;
    label: string;
    error?: string;
    className?: string;
}

const FormInput = forwardRef<HTMLInputElement, FormInputProps>(({ 
    id, 
    label, 
    error, 
    className = '', 
    ...rest 
}, ref) => {
    return (
        <div className={`${className}`}>
            <label className="block text-sm font-medium mb-1" htmlFor={id}>
                {label} {rest.required && <span className="text-red-500">*</span>}
            </label>
            <input 
                id={id}
                ref={ref}
                className={`form-input w-full px-2 py-3 ${(error) && 'border-red-300'}`}
                {...rest}
            />
            {error ? <div className='text-xs mt-1 text-red-500'>{error}</div> : null}
        </div>
    )
});

FormInput.displayName = 'FormInput';
export default memo(FormInput);