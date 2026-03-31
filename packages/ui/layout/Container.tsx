import React from "react";

interface ContainerProps {
    children: React.ReactNode;
    className?: string;
    fluid?: boolean;
}

const Container: React.FC<ContainerProps> = ({ children, className = "", fluid = true }) => {
    return (
        <div className="min-h-scree dark:bg-gray-900 max-w-9xl">
            <main
                className={`
          mx-auto 
          w-full 
          px-2 
          sm:px-3
          lg:px-4 
          py-3 
          sm:py-4 
          lg:py-5
          ${!fluid ? "max-w-7xl" : ""}
          ${className}
        `}>
                <div className="flex flex-col space-y-4">{children}</div>
            </main>
        </div>
    );
};

export default Container;
