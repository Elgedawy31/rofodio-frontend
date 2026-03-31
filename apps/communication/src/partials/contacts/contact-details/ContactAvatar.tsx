import React, { useState } from "react";
import { Image } from "lucide-react";
import ImageEditor from "@rofodio/ui/image-editor";

interface ContactAvatarProps {
  previewImage: string | null;
  selectedContactAvatar?: string | null;
  onAvatarChange: (file: File, previewUrl: string) => void;
}

const ContactAvatar: React.FC<ContactAvatarProps> = ({
  previewImage,
  selectedContactAvatar,
  onAvatarChange,
}) => {
  const [showImageEditor, setShowImageEditor] = useState<boolean>(false);
  const [tempImage, setTempImage] = useState<string | null>(null);

  const handleImageClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
          setTempImage(e.target?.result as string);
          setShowImageEditor(true);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleImageSave = (blob: Blob) => {
    const file = new File([blob], "avatar.jpg", {
      type: "image/jpeg",
    });

    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      onAvatarChange(file, e.target?.result as string);
    };
    reader.readAsDataURL(blob);
    setShowImageEditor(false);
    setTempImage(null);
  };

  return (
    <div>
      <img
        src={
          previewImage || selectedContactAvatar || "https://www.gravatar.com/avatar/?d=mp"
        }
        onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
          const target = e.target as HTMLImageElement;
          target.src = "https://www.gravatar.com/avatar/?d=mp";
        }}
        alt="Profile"
        className="w-44 h-4w-44 shrink-0 rounded-full object-cover"
      />
      <div
        className="flex gap-2 mt-3 text-primary-500 cursor-pointer"
        onClick={handleImageClick}
      >
        <Image size={20} />
        <p>change image</p>
      </div>
      {showImageEditor && (
        <ImageEditor
          image={tempImage}
          onSave={handleImageSave}
          onCancel={() => {
            setShowImageEditor(false);
            setTempImage(null);
          }}
        />
      )}
    </div>
  );
};

export default ContactAvatar;
