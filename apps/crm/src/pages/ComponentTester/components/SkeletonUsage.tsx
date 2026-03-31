import React, { useState } from "react";
import UniSkeleton from "@rofodio/ui/uni-skeleton";

function SkeletonUsage() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <div className={`p-8 ${theme === "dark" ? "bg-gray-900 text-white" : "bg-white text-gray-800"}`}>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Skeleton Components</h1>
        <button onClick={toggleTheme} className="px-4 py-2 rounded-md bg-primary-500 text-white hover:bg-primary-600">
          Toggle {theme === "light" ? "Dark" : "Light"} Mode
        </button>
      </div>

      <div className="space-y-12">
        {/* Basic Skeletons */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Basic Skeletons</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-lg mb-2">Rectangle</h3>
              <UniSkeleton height="100px" />
            </div>
            <div>
              <h3 className="text-lg mb-2">Rounded Rectangle</h3>
              <UniSkeleton rounded height="100px" />
            </div>
            <div>
              <h3 className="text-lg mb-2">Circle</h3>
              <UniSkeleton.Circle size="100px" />
            </div>
          </div>
        </section>

        {/* Text Skeletons */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Text Skeletons</h2>
          <div className="max-w-md space-y-2">
            <UniSkeleton.Text />
            <UniSkeleton.Text width="80%" />
            <UniSkeleton.Text width="60%" />
            <UniSkeleton.Text width="90%" />
          </div>
        </section>

        {/* Card Skeletons */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Card Skeletons</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <UniSkeleton.Card />
            <UniSkeleton.Card />
            <UniSkeleton.Card />
          </div>
        </section>

        {/* User Profile Skeleton */}
        <section>
          <h2 className="text-xl font-semibold mb-4">User Profile Skeleton</h2>
          <div className="flex items-center space-x-4">
            <UniSkeleton.Circle size="64px" />
            <div className="space-y-2 flex-1">
              <UniSkeleton.Text width="40%" />
              <UniSkeleton.Text width="70%" />
            </div>
          </div>
        </section>

        {/* Table Skeleton */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Table Skeleton</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-4">
              <UniSkeleton height="2rem" />
              <UniSkeleton height="2rem" />
              <UniSkeleton height="2rem" />
              <UniSkeleton height="2rem" />
            </div>
            {[1, 2, 3].map((row) => (
              <div key={row} className="grid grid-cols-4 gap-4">
                <UniSkeleton height="1.5rem" />
                <UniSkeleton height="1.5rem" />
                <UniSkeleton height="1.5rem" />
                <UniSkeleton height="1.5rem" />
              </div>
            ))}
          </div>
        </section>

        {/* No Animation */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Without Animation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <UniSkeleton animate={false} height="100px" />
            <UniSkeleton.Text animate={false} />
          </div>
        </section>
      </div>
    </div>
  );
}

export default SkeletonUsage;
