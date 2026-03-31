import React, { useState, useRef } from "react";
import {
    Popover,
    PopoverTrigger,
    PopoverContent,
    Button,
    Tabs,
    Tab,
    Input,
    Divider,
    Card,
    CardBody,
} from "@heroui/react";
import { Image as ImageIcon, Link, Upload, X } from "lucide-react";
import { ensureHttpPrefix } from "./utils";
import toast from "react-hot-toast";

// Image popover props
export interface ImagePopoverProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onInsertImage: (src: string, alt?: string) => void;
    onCancel: () => void;
    portalContainer?: HTMLElement | null;
}

// Image popover component
export const ImagePopover: React.FC<ImagePopoverProps> = ({
    isOpen,
    onOpenChange,
    onInsertImage,
    onCancel,
    portalContainer,
}) => {
    // State for image URL and alt text
    const [imageUrl, setImageUrl] = useState("");
    const [altText, setAltText] = useState("");
    const [selectedTab, setSelectedTab] = useState("url");
    const [previewUrl, setPreviewUrl] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Handle URL image insertion
    const handleUrlImageInsert = () => {
        if (!imageUrl.trim()) return;

        // Ensure URL has http/https prefix
        const url = ensureHttpPrefix(imageUrl);
        onInsertImage(url, altText);

        // Reset state
        setImageUrl("");
        setAltText("");
        setPreviewUrl("");
    };

    // Handle file selection
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Check if file is an image
        if (!file.type.startsWith("image/")) {
            alert("Please select an image file");
            return;
        }

        // Check file size (1MB = 1048576 bytes)
        if (file.size > 1048576) {
            toast.error("Image size must be less than 1MB");
            return;
        }

        // Convert to base64
        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target?.result) {
                setPreviewUrl(event.target.result as string);
            }
        };
        reader.readAsDataURL(file);
    };

    // Handle local image insertion
    const handleLocalImageInsert = () => {
        if (!previewUrl) return;

        onInsertImage(previewUrl, altText);

        // Reset state
        setAltText("");
        setPreviewUrl("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Handle cancel
    const handleCancel = () => {
        setImageUrl("");
        setAltText("");
        setPreviewUrl("");
        onCancel();
    };

    return (
        <Popover
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            placement="bottom"
            portalContainer={portalContainer || undefined}>
            <PopoverTrigger>
                <div className="inline-flex">
                    <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        className="relative"
                        // @ts-ignore
                        onPress={onOpenChange}>
                        <ImageIcon size={18} />
                    </Button>
                </div>
            </PopoverTrigger>

            <PopoverContent className="w-80">
                <div className="px-1 py-2">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium">Insert Image</h3>
                        <Button isIconOnly size="sm" variant="light" onPress={handleCancel}>
                            <X size={16} />
                        </Button>
                    </div>

                    <Tabs
                        selectedKey={selectedTab}
                        onSelectionChange={(key) => setSelectedTab(key as string)}
                        fullWidth
                        size="sm">
                        <Tab
                            key="url"
                            title={
                                <div className="flex items-center gap-1">
                                    <Link size={14} />
                                    <span>URL</span>
                                </div>
                            }>
                            <div className="mt-2 space-y-3">
                                <Input
                                    label="Image URL"
                                    placeholder="https://example.com/image.jpg"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    variant="bordered"
                                    size="sm"
                                    startContent={<Link size={16} className="text-gray-400" />}
                                />

                                <Input
                                    label="Alt Text (optional)"
                                    placeholder="Image description"
                                    value={altText}
                                    onChange={(e) => setAltText(e.target.value)}
                                    variant="bordered"
                                    size="sm"
                                />

                                {imageUrl && (
                                    <>
                                        <Divider className="my-2" />
                                        <div className="text-xs text-gray-500 mb-1">Preview:</div>
                                        <Card className="w-full h-32 overflow-hidden">
                                            <CardBody className="p-0 flex items-center justify-center">
                                                <img
                                                    src={ensureHttpPrefix(imageUrl)}
                                                    alt={altText || "Preview"}
                                                    className="max-w-full max-h-full object-contain"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src =
                                                            "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiNFNUU3RUIiLz48cGF0aCBkPSJNNDMuNzUgMzVINTYuMjVDNTcuMjE2NSAzNSA1OCAxLjc4MzUgNTggMi43NVY2Ny4yNUM1OCA2OC4yMTY1IDU3LjIxNjUgNjkgNTYuMjUgNjlINDMuNzVDNDIuNzgzNSA2OSA0MiA2OC4yMTY1IDQyIDY3LjI1VjM2Ljc1QzQyIDM1Ljc4MzUgNDIuNzgzNSAzNSA0My43NSAzNVoiIGZpbGw9IiM5Q0EzQUYiLz48cGF0aCBkPSJNNjUgNDMuNzVWNTYuMjVDNjUgNTcuMjE2NSA2NC4yMTY1IDU4IDYzLjI1IDU4SDMyLjc1QzMxLjc4MzUgNTggMzEgNTcuMjE2NSAzMSA1Ni4yNVY0My43NUMzMSA0Mi43ODM1IDMxLjc4MzUgNDIgMzIuNzUgNDJINjMuMjVDNjQuMjE2NSA0MiA2NSA0Mi43ODM1IDY1IDQzLjc1WiIgZmlsbD0iIzlDQTNBRiIvPjwvc3ZnPg==";
                                                    }}
                                                />
                                            </CardBody>
                                        </Card>
                                    </>
                                )}

                                <div className="flex justify-end gap-2 mt-4">
                                    <Button size="sm" variant="flat" color="danger" onPress={handleCancel}>
                                        Cancel
                                    </Button>
                                    <Button size="sm" color="primary" onPress={handleUrlImageInsert} isDisabled={!imageUrl.trim()}>
                                        Insert Image
                                    </Button>
                                </div>
                            </div>
                        </Tab>

                        <Tab
                            key="upload"
                            title={
                                <div className="flex items-center gap-1">
                                    <Upload size={14} />
                                    <span>Upload</span>
                                </div>
                            }>
                            <div className="mt-2 space-y-3">
                                <div
                                    className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                    onClick={() => fileInputRef.current?.click()}>
                                    <Upload size={24} className="mx-auto mb-2 text-gray-400" />
                                    <p className="text-sm text-gray-500">Click to upload an image</p>
                                    <p className="text-xs text-gray-400 mt-1">PNG, JPG, GIF up to 1MB</p>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                </div>

                                <Input
                                    label="Alt Text (optional)"
                                    placeholder="Image description"
                                    value={altText}
                                    onChange={(e) => setAltText(e.target.value)}
                                    variant="bordered"
                                    size="sm"
                                />

                                {previewUrl && (
                                    <>
                                        <Divider className="my-2" />
                                        <div className="text-xs text-gray-500 mb-1">Preview:</div>
                                        <Card className="w-full h-32 overflow-hidden">
                                            <CardBody className="p-0 flex items-center justify-center">
                                                <img
                                                    src={previewUrl}
                                                    alt={altText || "Preview"}
                                                    className="max-w-full max-h-full object-contain"
                                                />
                                            </CardBody>
                                        </Card>
                                    </>
                                )}

                                <div className="flex justify-end gap-2 mt-4">
                                    <Button size="sm" variant="flat" color="danger" onPress={handleCancel}>
                                        Cancel
                                    </Button>
                                    <Button size="sm" color="primary" onPress={handleLocalImageInsert} isDisabled={!previewUrl}>
                                        Insert Image
                                    </Button>
                                </div>
                            </div>
                        </Tab>
                    </Tabs>
                </div>
            </PopoverContent>
        </Popover>
    );
};

// Image button component
export const ImageButton: React.FC<{
    editor: any;
    portalContainer?: HTMLElement | null;
    onInsertImage: (src: string, alt?: string) => void;
}> = ({ portalContainer, onInsertImage }) => {
    const [isImagePopoverOpen, setIsImagePopoverOpen] = useState(false);

    return (
        <ImagePopover
            isOpen={isImagePopoverOpen}
            onOpenChange={setIsImagePopoverOpen}
            onInsertImage={onInsertImage}
            onCancel={() => setIsImagePopoverOpen(false)}
            portalContainer={portalContainer}
        />
    );
};
