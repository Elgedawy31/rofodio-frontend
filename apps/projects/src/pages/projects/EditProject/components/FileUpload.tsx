import { Upload } from "lucide-react";
import React, { useState, useCallback } from "react";
import toast from "react-hot-toast";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  initialFile?: File;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
  const [dragging, setDragging] = useState<boolean>(false);

  // Supported file types
  const supportedFileTypes = [
    "image/png",
    "image/jpeg",
    "image/gif",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ];

  // Handle drag over event
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  // Handle drag leave event
  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
  }, []);

  // Handle drop event
  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);

    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, []);

  // Handle file input change event
  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    []
  );

  // Handle file validation and preview
  const handleFile = useCallback(
    (file: File) => {
      if (file && supportedFileTypes.includes(file.type)) {
        // setFileName(file.name);
        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = () => {
            // setFilePreview(reader.result as string);
          };
          reader.readAsDataURL(file);
        } else {
          //   setFilePreview(null); // No preview for non-image files
        }
        onFileUpload(file); // Notify parent component
      } else {
        toast.error("Unsupported file type. Please upload a valid file.");
      }
    },
    [onFileUpload]
  );

  // Get file icon based on file type
  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) {
      return "🖼️"; // Image icon
    } else if (fileType === "application/pdf") {
      return "📄"; // PDF icon
    } else if (
      fileType === "application/msword" ||
      fileType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      return "📝"; // Word document icon
    } else if (
      fileType === "application/vnd.ms-excel" ||
      fileType ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      return "📊"; // Excel document icon
    }
    return "📁"; // Default file icon
  };

  return (
    <div
      className={`flex flex-col gap-2 items-center justify-center border-2 ${dragging ? "border-dashed border-blue-500" : "border-[#E4E5E7]"
        } rounded-lg p-4 py-[22px] transition-all relative`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <>
        <label
          htmlFor="file-upload"
          className="cursor-pointer dark:text-primary-500 text-primary-700"
        >
          <Upload size={22} className="" />
        </label>
        <input
          id="file-upload"
          type="file"
          accept={supportedFileTypes.join(",")}
          className="hidden"
          onChange={handleFileInputChange}
        />
        <p className="text-[#808081] text-[14px] leading-4">
          Drop file here or click to upload
        </p>
        <p className="text-[#808081] text-[14px] leading-4">
          Supports: PDF, DOC, DOCX, XLS, XLSX
        </p>
      </>
    </div>
  );
};

export default FileUpload;
