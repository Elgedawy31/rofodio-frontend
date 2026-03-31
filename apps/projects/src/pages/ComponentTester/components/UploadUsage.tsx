import { useState } from "react";
import { Card, CardBody } from "@heroui/card";
import { Divider } from "@heroui/divider";
import { Button } from "@heroui/button";
import toast from "react-hot-toast";
import UniUploadDoc, { UploadedFile as DocFile, ExistingFile } from "@rofodio/ui/uni-upload-doc";
import UniCircleUpload, { CircleFile } from "@rofodio/ui/uni-circle-upload";

function UploadUsage() {
  // State for UniUploadDoc
  const [files, setFiles] = useState<(DocFile | ExistingFile)[]>([]);

  // State for UniCircleUpload
  const [profileImage, setProfileImage] = useState<CircleFile | null>(null);
  const [teamImages, setTeamImages] = useState<(CircleFile | null)[]>([null, null, null]);

  // Example existing files
  const existingFiles: ExistingFile[] = [
    {
      url: "https://example.com/sample.pdf",
      name: "sample-document.pdf",
      type: "pdf",
      uploadDate: "2024-01-24"
    }
  ];

  // Example required documents
  const requiredDocuments = [
    { label: "ID Card", required: true },
    { label: "Resume", required: true },
    { label: "Cover Letter", required: false }
  ];

  const handleSubmit = () => {
    if (!profileImage) {
      toast.error("Please upload a profile image");
      return;
    }
    if (files.length === 0) {
      toast.error("Please upload at least one document");
      return;
    }
    toast.success("Files uploaded successfully!");
    // console.log("Submitted:", {
    //     profileImage,
    //     documents: files
    // });
  };

  const handleTeamImageChange = (index: number) => (file: CircleFile | null) => {
    setTeamImages(prev => {
      const newImages = [...prev];
      newImages[index] = file;
      return newImages;
    });
  };

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-8">
      <h1 className="text-2xl font-bold mb-4">Upload Components Usage Examples</h1>

      {/* Circle Upload Example */}
      <Card>
        <CardBody>
          <h2 className="text-xl font-semibold mb-4">Circle Upload Component</h2>
          <div className="space-y-8">
            {/* Basic Usage */}
            <div>
              <h3 className="text-lg font-medium mb-3">Basic Usage</h3>
              <UniCircleUpload
                onChange={setProfileImage}
                label="Profile Picture"
                helperText="Upload your profile picture"
                size="md"
                isRequired
              />
            </div>
            <Divider />
            {/* Different Sizes */}
            <div>
              <h3 className="text-lg font-medium mb-3">Different Sizes</h3>
              <div className="flex items-end gap-4">
                <UniCircleUpload size="sm" label="Small" />
                <UniCircleUpload size="md" label="Medium" />
                <UniCircleUpload size="lg" label="Large" />
                <UniCircleUpload size="xl" label="Extra Large" />
              </div>
            </div>
            <Divider />
            {/* Team Members Example */}
            <div>
              <h3 className="text-lg font-medium mb-3">Team Members Example</h3>
              <div className="flex items-end gap-4">
                {teamImages.map((img, index) => (
                  <UniCircleUpload
                    key={index}
                    onChange={handleTeamImageChange(index)}
                    value={img?.preview}
                    label={`Team Member ${index + 1}`}
                    size="lg"
                    helperText={img ? "Click to change" : "Upload photo"}
                  />
                ))}
              </div>
            </div>
            <Divider />
            {/* States */}
            <div>
              <h3 className="text-lg font-medium mb-3">Different States</h3>
              <div className="flex items-end gap-4">
                <UniCircleUpload
                  label="Required"
                  isRequired
                  helperText="This field is required"
                />
                <UniCircleUpload
                  label="Error"
                  isInvalid
                  errorMessage="Invalid image format"
                />
                <UniCircleUpload
                  label="Disabled"
                  isDisabled
                  helperText="This upload is disabled"
                />
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Document Upload Example */}
      <Card>
        <CardBody>
          <h2 className="text-xl font-semibold mb-4">Document Upload Component</h2>
          <div className="space-y-8">
            {/* Basic Document Upload */}
            <div>
              <h3 className="text-lg font-medium mb-3">Document Upload</h3>
              <UniUploadDoc
                title="Upload Documents"
                fileType="documents"
                onFilesChange={setFiles}
                maxFiles={3}
                description="Upload your documents here"
                requiredDocuments={requiredDocuments}
                existingFiles={existingFiles}
                onDeleteExisting={(file) => {
                  // console.log("Delete existing file:", file);
                  toast.success(`Deleted ${file.name}`);
                }}
              />
            </div>
            <Divider />
            {/* Image Upload */}
            <div>
              <h3 className="text-lg font-medium mb-3">Image Upload</h3>
              <UniUploadDoc
                title="Upload Images"
                fileType="images"
                maxFiles={5}
                description="Upload your images here"
              />
            </div>
            <Divider />
            {/* All Files Upload */}
            <div>
              <h3 className="text-lg font-medium mb-3">All Files Upload</h3>
              <UniUploadDoc
                title="Upload Any File"
                fileType="all"
                maxFiles={2}
                description="Upload any supported file"
              />
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-end">
        <Button
          color="primary"
          size="lg"
          onPress={handleSubmit}
        >
          Submit Files
        </Button>
      </div>
    </div>
  );
}

export default UploadUsage;