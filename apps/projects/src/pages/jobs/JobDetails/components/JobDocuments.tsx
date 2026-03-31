import React, { useState } from "react";
import { EllipsisVertical, Plus } from "lucide-react";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/react";
import CardContainer from "@rofodio/ui/card-container";
import AddModal from "@rofodio/ui/add-modal";
import DeleteModal from "@rofodio/ui/del-modal";
import DocumentForm from "./DocumentsForm";

// Assets
import pdfIcon from "/pdf-icon.png";
import wordIcon from "/word-icon.png";
import excelIcon from "/excel-icon.png";
import { useNavigate, useParams } from "react-router-dom";
import UniCard from "@rofodio/ui/uni-card";
import NoDataMsg from "@rofodio/ui/no-data";
import { mainPath } from "@/types/constants";

interface Document {
  _id: string;
  title: string;
  type: string;
  size: number;
  url: string;
  tags?: string[];
}

interface JobDocumentsProps {
  documents: Document[];
}

interface DocumentFormRef {
  submitForm: () => void;
}

const JobDocuments = ({ documents }: JobDocumentsProps) => {
  const [open, setOpen] = React.useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(
    null
  );
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [title, setTitle] = useState("Add New Document");
  const { id, jobId } = useParams();
  const navigate = useNavigate();
  const formRef = React.useRef<DocumentFormRef | null>(null);

  const getFileIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "docx":
      case "doc":
        return <img src={wordIcon} alt="word" className="w-8 h-8" />;
      case "pdf":
        return <img src={pdfIcon} alt="pdf" className="w-8 h-8" />;
      case "xlsx":
      case "xls":
        return <img src={excelIcon} alt="excel" className="w-8 h-8" />;
      case "pptx":
      case "ppt":
        return <img src={pdfIcon} alt="powerpoint" className="w-8 h-8" />; // You might want to add a PowerPoint icon
      default:
        return <img src={pdfIcon} alt="document" className="w-8 h-8" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleSubmit = (data: Partial<Document>) => {
    setSelectedDocument(null);
    setOpen(false);
  };

  const handleModalSave = () => {
    formRef.current?.submitForm();
  };

  return (
    <CardContainer className="overflow-y-scroll force-h-400 !p-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-medium text-primary-500 dark:text-primary-300">
          Documents
        </h2>
        <button
          onClick={() =>
            navigate(
              `${mainPath}/${id}/jobs/${jobId}/edit`
            )
          }
          className="flex items-center justify-center bg-[#2646990F] dark:bg-gray-200 h-8 w-8 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
        >
          <Plus className="w-6 h-6 text-primary-700 dark:text-primary-300" />
        </button>
      </div>

      {documents.length === 0 ? (
        // <div className="flex items-center justify-center h-48 bg-gray-50 dark:bg-gray-800 rounded-lg">
        //   <p className="text-gray-500 dark:text-gray-400">
        //     No documents available
        //   </p>
        // </div>
        <NoDataMsg title="No documents available" />
      ) : (
        <div className="space-y-4">
          {documents.map((document: Document) => (
            <div
              key={document._id}
              className="flex items-center justify-between p-2 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                {getFileIcon(document.type)}
                <div>
                  <h3 className="font-medium text-sm text-gray-900 dark:text-white">
                    {document.title}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatFileSize(document.size)}
                    </p>
                    {document.tags && document.tags.length > 0 && (
                      <div className="flex gap-1">
                        {document.tags.map((tag: string, index: number) => (
                          <span
                            key={index}
                            className="px-2 py-0.5 text-xs rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <a
                href={document.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300"
              >
                Open
              </a>
              {/* <Dropdown
                placement="bottom-end"
                classNames={{
                  base: "rounded-1",
                  content: "bg-[#F6F8FC] dark:bg-gray-800 p-0 min-w-10 w-[120px] text-center",
                }}
              >
                <DropdownTrigger>
                  <EllipsisVertical className="cursor-pointer" />
                </DropdownTrigger>
                <DropdownMenu aria-label="Document Actions">
                  <DropdownItem
                    key="edit"
                    onPress={() => {
                      setSelectedDocument(document);
                      setTitle("Edit Document");
                      setOpen(true);
                    }}
                  >
                    Edit
                  </DropdownItem>
                  <DropdownItem
                    key="delete"
                    className="text-danger"
                    color="danger"
                    onPress={() => {
                      setSelectedDocument(document);
                      setIsDeleteOpen(true);
                    }}
                  >
                    Delete
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown> */}
            </div>
          ))}
        </div>
      )}

      {/* <AddModal
        size="xl"
        isOpen={open}
        onClose={() => {
          setOpen(false);
          setSelectedDocument(null);
        }}
        onSave={handleModalSave}
        title={title}
      >
        <DocumentForm 
          onSave={handleSubmit} 
          ref={formRef}
          values={selectedDocument}
        />
      </AddModal>
      <DeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedDocument(null);
        }}
        deleteHandler={() => {
          setSelectedDocument(null);
          setIsDeleteOpen(false);
        }}
        isPending={false}
        deleteMessage={`Are you sure you want to delete Document "${selectedDocument?.title}"?`}
      /> */}
    </CardContainer>
  );
};

export default JobDocuments;
