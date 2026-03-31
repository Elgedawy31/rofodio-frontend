import { SwatchBook } from 'lucide-react'
import React from 'react'

interface ThemeColorProps {
  colors: Record<string, { hex: string; name: string }>;
  handleColorChange: (key: string) => void;
  selectedColor: string;
}

export default function ThemeColor({ colors, handleColorChange, selectedColor }: ThemeColorProps) {
  return (
    <div className="space-y-4 mb-6">
      <div className="flex items-center">
        <SwatchBook className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
        <div className="flex-grow">
          <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
            Theme Color
          </span>
          <div className="flex gap-3 mt-2 flex-wrap">
            {Object.entries(colors).map(([key, color]) => (
              <button
                key={key}
                onClick={() => handleColorChange(key)}
                className={`w-8 h-8 rounded-full border-2 ${selectedColor === key
                  ? "border-gray-600 dark:border-white"
                  : "border-transparent"
                  }`}
                style={{ backgroundColor: color.hex }}
                title={color.name}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
