import  { memo } from "react";

const FormInput = ({ id, label, error, className = '', ...rest }:any) => {
    return (
        <div className={`${className}`}>
            <label className="block text-sm font-medium mb-1" htmlFor={id}>
                {label} {rest.required && <span className="text-red-500">*</span>}
            </label>
            <input id={id}
                className={`form-input w-full px-2 py-3 ${(error) && 'border-red-300'}`}
                {...rest}
            />
            {error ? <div className='text-xs mt-1 text-red-500'>{error}</div> : null}
        </div>
    )
};

export default memo(FormInput);
