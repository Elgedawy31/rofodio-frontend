import React, { memo } from "react";

const FormTextArea = ({id, label, error,row =4, ...rest}) => {
    return (
        <div>
            <label className="block text-sm font-medium mb-1" htmlFor={id}>
                {label} {rest.required && <span className="text-red-500">*</span>}
            </label>
            <textarea id={id} 
            className={`form-textarea w-full px-2 py-1 ${error && 'border-red-300'} `} rows={row} 
            {...rest}
            ></textarea>
            {error ? <div className='text-xs mt-1 text-red-500'>{error}</div> : null}
        </div>
    )
};

export default memo(FormTextArea);
