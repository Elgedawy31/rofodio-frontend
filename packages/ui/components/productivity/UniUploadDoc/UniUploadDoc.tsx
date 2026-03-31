import React from "react";
import {
  Upload,
  FileText,
  FileSpreadsheet,
  File,
  X,
  Image as ImageIcon,
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import { AiFillFilePdf } from "react-icons/ai";
import toast from "react-hot-toast";

export interface RequiredDocument {
  label: string;
  required?: boolean;
}

export interface ExistingFile {
  url: string;
  name: string;
  type: string;
  uploadDate?: string;
}

export interface UploadedFile {
  file: File;
  name: string;
  uploadDate: string;
  type: string;
  preview?: string;
}

export type FileType = "documents" | "images" | "all";

interface UniUploadDocProps {
  title?: string;
  fileType?: FileType;
  onFilesChange?: (files: (UploadedFile | ExistingFile)[]) => void;
  maxFiles?: number;
  description?: string;
  showFileList?: boolean;
  className?: string;
  requiredDocuments?: RequiredDocument[];
  existingFiles?: ExistingFile[];
  onDeleteExisting?: (file: ExistingFile) => void;
}

const ACCEPTED_FILE_TYPES = {
  documents: {
    "application/pdf": [".pdf"],
    "application/msword": [".doc"],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    "application/vnd.ms-excel": [".xls"],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
  },
  images: {
    "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp"],
  },
};

const getFileTypeDescription = (fileType: FileType) => {
  switch (fileType) {
    case "documents":
      return "Supports: PDF, DOC, DOCX, XLS, XLSX";
    case "images":
      return "Supports: PNG, JPG, JPEG, GIF, WEBP";
    case "all":
      return "Supports: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, JPEG, GIF, WEBP";
    default:
      return "";
  }
};

const UniUploadDoc: React.FC<UniUploadDocProps> = ({
  title = "Upload Files",
  fileType = "documents",
  onFilesChange,
  maxFiles = 0,
  description,
  showFileList = true,
  className = "",
  requiredDocuments = [],
  existingFiles = [],
  onDeleteExisting,
}) => {
  const [uploadedFiles, setUploadedFiles] = React.useState<UploadedFile[]>([]);
  const [allFiles, setAllFiles] = React.useState<(UploadedFile | ExistingFile)[]>([]);
  const allFilesRef = React.useRef<(UploadedFile | ExistingFile)[]>([]);

  const acceptedTypes =
    fileType === "all"
      ? { ...ACCEPTED_FILE_TYPES.documents, ...ACCEPTED_FILE_TYPES.images }
      : ACCEPTED_FILE_TYPES[fileType];

  const defaultDescription = description || getFileTypeDescription(fileType);

  React.useEffect(() => {
    const combined = [...existingFiles, ...uploadedFiles];

    const hasChanged =
      combined.length !== allFilesRef.current.length ||
      combined.some((f, i) => f.name !== allFilesRef.current[i]?.name);

    if (hasChanged) {
      allFilesRef.current = combined;
      setAllFiles(combined);
      onFilesChange?.(combined);
    }
  }, [uploadedFiles, existingFiles, onFilesChange]);

  const onDrop = React.useCallback(
    (acceptedFiles: File[]) => {
      const processFile = (file: File): UploadedFile => {
        const isImage = file.type.startsWith("image/");
        let preview: string | undefined;

        if (isImage) {
          preview = URL.createObjectURL(file);
        }

        return {
          file,
          name: file.name,
          uploadDate: new Date().toISOString().split("T")[0],
          type: file.name.split(".").pop() || "",
          preview,
        };
      };

      const newFiles = acceptedFiles.map(processFile);

      const remainingSlots =
        maxFiles > 0 ? maxFiles - allFilesRef.current.length : Infinity;
      const filesToAdd = newFiles.slice(0, remainingSlots);

      setUploadedFiles((prev) => [...prev, ...filesToAdd]);
    },
    [maxFiles]
  );

  const removeFile = (index: number, isExisting: boolean) => {
    if (isExisting) {
      const fileToRemove = existingFiles[index];
      onDeleteExisting?.(fileToRemove);
    } else {
      const uploadedIndex = index - existingFiles.length;
      const fileToRemove = uploadedFiles[uploadedIndex];
      if (fileToRemove.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      setUploadedFiles((prev) => prev.filter((_, i) => i !== uploadedIndex));
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedTypes,
    maxFiles: maxFiles > 0 ? maxFiles - allFilesRef.current.length : undefined,
    disabled: maxFiles > 0 && allFilesRef.current.length >= maxFiles,
    validator: (file) => {
      const isImage = file.type.startsWith("image/");
      const documentMimeTypes = Object.keys(ACCEPTED_FILE_TYPES.documents);
      const isDocument = documentMimeTypes.includes(file.type);

      if (isImage && file.size > 1 * 1024 * 1024) {
        toast.error("Image exceeds 1MB limit");
        return { code: "file-too-large", message: "Image exceeds 1MB limit" };
      }
      if (isDocument && file.size > 2 * 1024 * 1024) {
        toast.error("Document exceeds 2MB limit");
        return { code: "file-too-large", message: "Document exceeds 2MB limit" };
      }
      return null;
    },
  });

  const getFilePreview = (file: UploadedFile | ExistingFile): string | undefined => {
    if ("preview" in file) return file.preview;
    if ("url" in file && file.type.match(/^(jpg|jpeg|png|gif|webp)$/i)) return file.url;
    return undefined;
  };

  const getFileIcon = (file: UploadedFile | ExistingFile) => {
    const preview = getFilePreview(file);
    if (preview) {
      return <img src={preview} alt="preview" className="w-10 h-10 object-contain rounded" />;
    }

    switch (file.type.toLowerCase()) {
      case "pdf":
        return <AiFillFilePdf className="w-6 h-6 text-red-500" />;
      case "doc":
      case "docx":
        return <FileText className="w-6 h-6 text-blue-500" />;
      case "xls":
      case "xlsx":
        return <FileSpreadsheet className="w-6 h-6 text-green-500" />;
      case "png":
      case "jpg":
      case "jpeg":
      case "gif":
      case "webp":
        return <ImageIcon className="w-6 h-6 text-purple-500" />;
      default:
        return <File className="w-6 h-6 text-gray-500" />;
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {title && <h2 className="text-2xl font-bold mb-4">{title}</h2>}

      <div className="w-full mb-6 bg-white dark:bg-gray-900 rounded-lg shadow">
        <div className="p-8">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${isDragActive ? "border-primary bg-primary/10" : "border-gray-300 hover:border-primary"}
              ${maxFiles > 0 && allFilesRef.current.length >= maxFiles ? "opacity-50 cursor-not-allowed" : ""}
            `}
          >
            <input {...getInputProps()} />
            <Upload className="mx-auto mb-4 w-12 h-12 text-gray-400" />
            <p className="text-lg mb-2">Drop files here or click to upload</p>
            {defaultDescription && <p className="text-sm text-gray-500">{defaultDescription}</p>}
            {maxFiles > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                Files: {allFilesRef.current.length} / {maxFiles}
              </p>
            )}
          </div>
        </div>
      </div>

      {requiredDocuments.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-3">Required Documents:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {requiredDocuments.map((doc, index) => (
              <div key={index} className="text-sm text-gray-600">
                • {doc.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {showFileList && allFiles.length > 0 && (
        <div className="space-y-4">
          <ul className="space-y-3">
            {allFiles.map((file, index) => (
              <li
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg group"
              >
                <div className="flex items-center gap-2">
                  {getFileIcon(file)}
                  <span className="font-medium">{file.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">{file.uploadDate || "Existing file"}</span>
                  <button
                    type="button"
                    onClick={() => removeFile(index, index < existingFiles.length)}
                    className="p-1 rounded-full hover:bg-gray-200 text-gray-500 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    aria-label="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default UniUploadDoc;
