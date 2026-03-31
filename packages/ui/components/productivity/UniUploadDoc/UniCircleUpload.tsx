import React, { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { Camera, X, Upload, AlertCircle } from "lucide-react";
import { Progress } from "@heroui/react";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence } from "framer-motion";

const MAX_UPLOAD_SIZE = {
  docs: 10 * 1024 * 1024, // 10 MB
  images: 4 * 1024 * 1024, // 4 MB
};
export interface CircleFile {
  file: File;
  preview: string;
}

interface UniCircleUploadProps {
  onChange?: (file: CircleFile | null) => void;
  value?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  label?: string;
  className?: string;
  errorMessage?: string;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isRequired?: boolean;
  helperText?: string;
  placeholder?: React.ReactNode;
  maxSizeInMB?: number;
}

const sizeClasses = {
  sm: {
    wrapper: "w-20 h-20",
    icon: "w-6 h-6",
    button: "w-6 h-6 text-tiny",
  },
  md: {
    wrapper: "w-24 h-24",
    icon: "w-8 h-8",
    button: "w-7 h-7 text-small",
  },
  lg: {
    wrapper: "w-32 h-32",
    icon: "w-10 h-10",
    button: "w-8 h-8 text-small",
  },
  xl: {
    wrapper: "w-40 h-40",
    icon: "w-12 h-12",
    button: "w-9 h-9 text-small",
  },
};

const UniCircleUpload: React.FC<UniCircleUploadProps> = ({
  onChange,
  value,
  size = "md",
  label,
  className,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  helperText,
  placeholder,
  maxSizeInMB = MAX_UPLOAD_SIZE.images / 1024 / 1024,
}) => {
  const [uploadedFile, setUploadedFile] = useState<CircleFile | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragReject, setIsDragReject] = useState(false);
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (showError) {
      const timer = setTimeout(() => setShowError(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showError]);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];


        if (file.size > maxSizeInMB * 1024 * 1024) {
          setShowError(true);
          return;
        }

        // Simulate upload progress
        let progress = 0;
        const interval = setInterval(() => {
          progress += 10;
          setUploadProgress(progress);
          if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setUploadProgress(0);
              const newFile = {
                file,
                preview: URL.createObjectURL(file),
              };
              setUploadedFile(newFile);
              onChange?.(newFile);
            }, 500);
          }
        }, 50);
      }
    },
    [onChange, maxSizeInMB]
  );

  const { getRootProps, getInputProps, isDragActive, isDragAccept } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp"],
    },
    maxFiles: 1,
    disabled: isDisabled,
    onDragEnter: () => setIsDragReject(false),
    onDragLeave: () => setIsDragReject(false),
    onDropRejected: () => setIsDragReject(true),
  });

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setUploadedFile(null);
    onChange?.(null);
  };

  const previewUrl = uploadedFile?.preview || value;

  return (
    <div className={twMerge("flex flex-col items-center gap-1.5", className)}>
      {label && (
        <motion.label
          className="block text-sm text-default-600 font-medium"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}>
          {label}
          {isRequired && <span className="text-danger ml-1">*</span>}
        </motion.label>
      )}
      <div
        {...getRootProps()}
        className={twMerge(
          sizeClasses[size].wrapper,
          "relative rounded-full cursor-pointer transition-all duration-300",
          "border border-dashed hover:border-solid",
          isDragActive && !isDragReject ? "border-primary/50 scale-105 !border-solid" : "border-default-300/50",
          isDragReject ? "border-danger/50" : "",
          isDragAccept ? "border-success/50" : "",
          isInvalid ? "border-danger/50" : "",
          isDisabled ? "opacity-50 cursor-not-allowed" : "",
          "group hover:shadow-xl hover:shadow-primary/10",
          "bg-content1/50 backdrop-blur-sm dark:bg-content1/5",
          "hover:bg-primary/5 dark:hover:bg-primary/10"
        )}>
        <input {...getInputProps()} />

        <AnimatePresence mode="wait">
          {uploadProgress > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center">
              <Progress
                size="sm"
                value={uploadProgress}
                color="primary"
                className="w-2/3"
                aria-label="Upload progress"
              />
            </motion.div>
          ) : previewUrl ? (
            <motion.div
              className="relative w-full h-full p-2"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}>
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-full rounded-full object-contain ring-1 ring-white/10"
              />
              {/* Hover Overlay */}
              {!isDisabled && (
                <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-black/20 to-black/40 backdrop-blur-[2px]" />
                  <div className="absolute inset-0 bg-primary/10 mix-blend-overlay" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Camera
                      className={twMerge(
                        "text-white/90 drop-shadow-lg transform translate-y-1 group-hover:translate-y-0 transition-transform duration-300",
                        sizeClasses[size].icon
                      )}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              className="w-full h-full rounded-full flex flex-col items-center justify-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}>
              {placeholder || (
                <>
                  <Upload
                    className={twMerge(
                      "text-default-400 group-hover:text-primary transition-all duration-300",
                      "transform group-hover:-translate-y-1",
                      sizeClasses[size].icon
                    )}
                  />
                  {size === "lg" || size === "xl" ? (
                    <span className="text-tiny text-default-400 text-center px-2 transition-colors duration-300 group-hover:text-primary">
                      Drop image here or click to upload
                    </span>
                  ) : null}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Remove Button */}
        {previewUrl && !isDisabled && (
          <div
            className="absolute -top-1.5 -right-1.5 z-10"
            onClick={handleRemove}
            onMouseDown={(e) => e.stopPropagation()}
            onMouseUp={(e) => e.stopPropagation()}>
            <div
              className={twMerge(
                "flex items-center justify-center",
                // "bg-danger hover:bg-danger-500 dark:hover:bg-danger-600",
                "rounded-full cursor-pointer",
                "transition-all duration-200",
                "hover:scale-110 active:scale-95",
                // "shadow-sm hover:shadow-danger/25",
                sizeClasses[size].button
              )}>
              <X className="w-1/2 h-1/2 text-danger-600" strokeWidth={2.5} />
            </div>
          </div>
        )}
      </div>

      {/* Error Message with Animation */}
      <AnimatePresence>
        {((isInvalid && errorMessage) || showError) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-1 text-tiny text-danger">
            <AlertCircle className="w-3 h-3" />
            <span>{showError ? `File size must be less than ${maxSizeInMB}MB` : errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Helper Text with Animation */}
      <AnimatePresence>
        {helperText && !isInvalid && !showError && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-tiny text-default-400">
            {helperText}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UniCircleUpload;
