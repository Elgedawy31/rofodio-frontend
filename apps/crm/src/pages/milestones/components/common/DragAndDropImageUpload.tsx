import { Button } from "@heroui/button";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
const DragAndDropImageUpload = ({
  handleAddImage,
  image,
}: {
  handleAddImage: (image: File | null) => void;
  image?: File;
}) => {
  const [dragging, setDragging] = useState<boolean>(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Handle drag over event
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
  };

  // Handle drag enter event
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
  };

  // Handle drag leave event
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
  };

  // Handle drop event
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);

    // Get the dropped file
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  // Handle file input change event
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  // Common function to handle file validation, preview, and modification
  const handleFile = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      // Call the parent's handler to update the image
      handleAddImage(file);
      // Read the file and set it as the image preview
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      showErrorToast("Please upload a valid image file.");
    }
  };

  // Handle removing the current image
  const handleRemoveImage = () => {
    setImagePreview(null);
    handleAddImage(null); // Pass null to indicate removal
  };

  return (
    <div
      className={`flex flex-col items-center justify-center border-1 ${dragging && "border-dashed bg-black bg-opacity-10"
        } border-[#E4E5E7] rounded-lg px-4 py-2 h-[150px] transition-all relative`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {imagePreview || image ? (
        <>
          <img
            src={imagePreview || (image && URL.createObjectURL(image))}
            alt="Preview"
            className="w-12 h-12 object-cover rounded-full"
          />
          <Button
            onPress={handleRemoveImage}
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 min-w-0 h-6 flex items-center justify-center"
            isIconOnly
          >
            <X size={20} />
          </Button>
        </>
      ) : (
        <>
          <p className="text-gray-500">Drag & Drop Image</p>
          <p className="text-gray-500">or</p>
          <label
            htmlFor="file-upload"
            className="cursor-pointer text-primary-500 underline"
          >
            Browse
          </label>
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileInputChange}
          />
        </>
      )}
    </div>
  );
};

export default DragAndDropImageUpload;
