import React, { useCallback, useRef, useState, useEffect } from "react";
import { DrawIoEmbed } from "react-drawio";
import { useNavigate, useParams } from "react-router-dom";
import SaveFlowchartModal from "./SaveFlowchartModal";
import { useCreateFlowchart, useFlowchart, useUpdateFlowchart, useDeleteFlowchart } from "@/lib/actions/flowcharts.actions";
import { useUploadDocument } from "@/lib/actions/upload.actions";
import { uploadFiles } from "@rofodio/utils/utils";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import toast from "react-hot-toast";
import { mainPath } from "@/types/constants";
import { useThemeProvider } from "host/theme-context";
import { type FlowchartFormData } from "@/lib/schemas/flowchart.schema";
import logger from "@/utils/logger";

const FlowChart: React.FC = () => {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [modalOpen, setModalOpen] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [iframeKey, setIframeKey] = useState<number>(0);
    const [diagramXml, setDiagramXml] = useState<string>("");
    const loadedRef = useRef<boolean>(false);

    const [selectedProject, setSelectedProject] = useState<{
        value: string;
        label: string;
    } | null>(null);
    const [selectedTask, setSelectedTask] = useState<string | null>(null);
    const [confirmSelectProject, setConfirmSelectProject] = useState<boolean>(false);
    const [confirmSelectTask, setConfirmSelectTask] = useState<boolean>(false);

    const navigate = useNavigate();
    const { id: flowChartId } = useParams<{ id?: string }>();

    const [taskTypeFlow, setTaskTypeFlow] = useState<string>("");

    // Theme integration
    const { currentTheme } = useThemeProvider();
    const isDarkMode = currentTheme === "dark";

    // Integration with flowcharts actions
    const { uploadDocument, isPending: isPendingUpload } = useUploadDocument();
    const { createFlowchart, isPending: isCreating, isSuccess: isCreatingSuccess } = useCreateFlowchart();

    // Fetch existing flowchart if flowChartId is provided
    const { data: existingFlowchart, isPending: isLoadingFlowchart } = useFlowchart(flowChartId || "", !!flowChartId);

    const [flowchartFileName, setFlowchartFileName] = useState<string>(
        existingFlowchart?.title || `diagram-${Date.now()}`
    );
    const { updateFlowchart, isPending: isUpdatingFlowchart, isSuccess: isUpdatingFlowchartSuccess } =
        useUpdateFlowchart(flowChartId || "");
    const { deleteFlowchart, isPending: isDeletingFlowchart } = useDeleteFlowchart(flowChartId || "");

    // Load and extract XML from flowchart HTML file
    const loadFlowchartXml = useCallback(async () => {
        const fileUrl = existingFlowchart?.url;

        if (fileUrl && !diagramXml) {
            setIsLoading(true);
            setError(null);
            try {
                logger.debug("Loading flowchart from URL:", fileUrl);
                const response = await fetch(fileUrl);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const htmlContent = await response.text();
                logger.debug("Received flowchart HTML data, extracting diagram XML...");

                // Extract the diagram XML from the HTML file
                let extractedXml = "";

                logger.debug("HTML content length:", htmlContent.length);

                // Check if this is a data URI format
                if (htmlContent.startsWith('data:image/svg+xml;base64,')) {
                    try {
                        // Extract base64 data
                        const base64Data = htmlContent.replace('data:image/svg+xml;base64,', '');
                        const decodedSvg = atob(base64Data);
                        logger.debug("Decoded SVG from data URI");

                        // Look for content attribute with URL-encoded mxfile data
                        const contentMatch = decodedSvg.match(/content="([^"]+)"/);
                        if (contentMatch) {
                            try {
                                // Decode the URL-encoded content
                                const urlDecodedContent = decodeURIComponent(contentMatch[1]);
                                logger.debug("URL decoded content found");
                                logger.debug("URL decoded content preview:", urlDecodedContent.substring(0, 500));

                                // Look for mxfile in the decoded content (fixed pattern to handle &quot; inside attributes)
                                const mxfileMatch = urlDecodedContent.match(/&lt;mxfile.*?&gt;(.*?)&lt;\/mxfile&gt;/s);
                                if (mxfileMatch) {
                                    // Decode HTML entities
                                    let xmlContent = mxfileMatch[0];
                                    xmlContent = xmlContent.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
                                    extractedXml = xmlContent;
                                    logger.debug("Extracted mxfile XML from SVG content attribute");
                                } else {
                                    // Try direct mxfile search
                                    const directMxfileMatch = urlDecodedContent.match(/<mxfile[^>]*>(.*?)<\/mxfile>/s);
                                    if (directMxfileMatch) {
                                        extractedXml = directMxfileMatch[0];
                                        logger.debug("Extracted direct mxfile XML from content");
                                    } else {
                                        // Try to find any mxfile pattern
                                        logger.debug("Searching for any mxfile patterns in content...");
                                        if (urlDecodedContent.includes('mxfile')) {
                                            logger.debug("Content contains 'mxfile' but pattern didn't match");
                                            // Try a more flexible pattern
                                            const flexibleMatch = urlDecodedContent.match(/mxfile[^>]*>(.*?)<\/mxfile/s);
                                            if (flexibleMatch) {
                                                extractedXml = `<mxfile>${flexibleMatch[1]}</mxfile>`;
                                                logger.debug("Extracted with flexible pattern");
                                            }
                                        }
                                    }
                                }
                            } catch (decodeError) {
                                logger.warn("Failed to decode content attribute:", decodeError);
                            }
                        }

                        // If still no XML, try looking for mxfile directly in SVG
                        if (!extractedXml) {
                            const svgMxfileMatch = decodedSvg.match(/<mxfile[^>]*>(.*?)<\/mxfile>/s);
                            if (svgMxfileMatch) {
                                extractedXml = svgMxfileMatch[0];
                                logger.debug("Extracted mxfile XML directly from SVG");
                            }
                        }
                    } catch (parseError) {
                        logger.warn("Failed to parse data URI:", parseError);
                    }
                } else {
                    // Handle regular HTML content
                    // Try to extract from mxfile content in HTML
                    const mxfileMatch = htmlContent.match(/<mxfile[^>]*>(.*?)<\/mxfile>/s);
                    if (mxfileMatch) {
                        extractedXml = mxfileMatch[0];
                        logger.debug("Extracted mxfile XML from HTML");
                    } else {
                        // Try other extraction methods for regular HTML
                        const dataMatch = htmlContent.match(/data-mxgraph="([^"]+)"/);
                        if (dataMatch) {
                            try {
                                const decodedData = decodeURIComponent(dataMatch[1]);
                                const jsonData = JSON.parse(decodedData);
                                extractedXml = jsonData.xml || "";
                                logger.debug("Extracted XML from data-mxgraph attribute");
                            } catch (parseError) {
                                logger.warn("Failed to parse data-mxgraph content:", parseError);
                            }
                        }
                    }
                }

                // Final fallback attempts
                if (!extractedXml) {
                    logger.warn("No diagram XML found with primary methods, trying fallbacks...");

                    // Try to find any XML-like content
                    const xmlMatch = htmlContent.match(/<mxGraphModel[^>]*>.*?<\/mxGraphModel>/s);
                    if (xmlMatch) {
                        extractedXml = xmlMatch[0];
                        logger.debug("Found mxGraphModel XML directly");
                    }
                }

                if (extractedXml) {
                    logger.debug("Setting diagram XML for DrawIoEmbed");
                    setDiagramXml(extractedXml);
                } else {
                    logger.warn("No valid XML found in flowchart file");
                }
            } catch (err: any) {
                logger.error("Failed to load flowchart:", err);
                showErrorToast(err);
                setError(`Failed to load flowchart: ${err.message}`);
            } finally {
                setIsLoading(false);
            }
        }
    }, [existingFlowchart?.url, diagramXml]);
    // Store the HTML data and image when user clicks save in Draw.io
    const [pendingHtmlData, setPendingHtmlData] = useState<string | null>(null);
    const [pendingImageData, setPendingImageData] = useState<string | null>(null);
    const [isCapturingImage, setIsCapturingImage] = useState<boolean>(false);

    // Handle saving the diagram - this now captures both HTML and image
    const handleSave = async (htmlData: string) => {
        logger.debug("Received flowchart HTML data from Draw.io...");
        setPendingHtmlData(htmlData);

        // Now request the image export
        setIsCapturingImage(true);
        const iframes = document.getElementsByTagName("iframe");
        for (const iframe of iframes) {
            if (iframe.src.includes("diagrams.net")) {
                iframe.contentWindow?.postMessage(
                    JSON.stringify({
                        action: "export",
                        format: "png",
                        embedImages: true,
                        border: 10,
                        scale: 1,
                        transparent: false,
                        background: "#ffffff"
                    }),
                    "*"
                );
                break;
            }
        }
    };

    // Handle the image export response
    const handleImageExport = (imageData: string) => {
        logger.debug("Received flowchart image data from Draw.io, opening modal...");
        setPendingImageData(imageData);
        setIsCapturingImage(false);
        setModalOpen(true);
    };

    // Handle the actual save process after form submission
    const handleActualSave = async (formData: FlowchartFormData) => {
        if (!pendingHtmlData) {
            logger.error("No HTML data available for saving");
            return;
        }

        setIsLoading(true);
        setError(null);
        logger.debug("Processing flowchart save with form data:", formData);

        try {
            // Upload HTML file
            const htmlBlob = new Blob([pendingHtmlData], { type: "text/html" });
            const htmlFile = new File([htmlBlob], `${formData.title}.html`, {
                type: "text/html",
            });
            const htmlFormData = new FormData();
            htmlFormData.append("document", htmlFile);
            const htmlFileResponse = await uploadDocument(htmlFormData);

            let thumbnailUrl = "";

            // Upload image file if available
            if (pendingImageData) {
                try {
                    // Convert base64 to blob
                    const base64Data = pendingImageData.split(',')[1];
                    const imageBlob = new Blob([Uint8Array.from(atob(base64Data), c => c.charCodeAt(0))], { type: "image/png" });
                    const imageFile = new File([imageBlob], `${formData.title}_thumbnail.png`, {
                        type: "image/png",
                    });

                    // Use uploadFiles for image upload
                    const uploadedImageUrls = await uploadFiles([imageFile]);
                    thumbnailUrl = uploadedImageUrls[0];
                    logger.debug("Thumbnail uploaded successfully:", thumbnailUrl);
                } catch (imageError) {
                    console.warn("Failed to upload thumbnail, continuing without it:", imageError);
                }
            }

            if (flowChartId && existingFlowchart) {
                // Update existing flowchart using new flowchart actions
                await updateFlowchart({
                    title: formData.title,
                    description: formData.description,
                    url: htmlFileResponse.data.url,
                    ...(thumbnailUrl && { thumbnail: thumbnailUrl }),
                    ...(formData.project && { project: formData.project }),
                    tags: formData.tags || [],
                    isFavorite: existingFlowchart.isFavorite,
                });
                toast.success("Flowchart updated successfully");
            } else {
                // Create new flowchart
                await createFlowchart({
                    title: formData.title,
                    description: formData.description,
                    url: htmlFileResponse.data.url,
                    ...(thumbnailUrl && { thumbnail: thumbnailUrl }),
                    ...(formData.project && { project: formData.project }),
                    tags: formData.tags || [],
                    isFavorite: false,
                });
                toast.success("Flowchart added successfully");
            }

            // Close modal and clear pending data
            setModalOpen(false);
            setPendingHtmlData(null);
            setPendingImageData(null);
        } catch (error: any) {
            logger.error(error);
            showErrorToast(error);
            setError("Failed to save diagram. Please try again.");
        } finally {
            setIsLoading(false);
            setSelectedProject(null);
            setSelectedTask(null);
        }
    };

    // Handle cancel/close modal - clear pending data
    const handleCancel = () => {
        logger.debug("Canceling flowchart save, clearing pending data...");
        setPendingHtmlData(null);
        setPendingImageData(null);
    };
    // Add this state near other useState declarations
    const [isIframeReady, setIsIframeReady] = useState(false);

    // Update handleMessage to set iframe readiness
    const handleMessage = useCallback(
        (event: MessageEvent) => {
            if (event.data && typeof event.data === "string") {
                try {
                    const msg = JSON.parse(event.data);
                    logger.debug("Received message from Draw.io:", msg);
                    if (msg.event === "init") {
                        logger.debug("Draw.io initialized");
                        setIsIframeReady(true); // Set iframe as ready
                    } else if (msg.event === "export") {
                        if (isCapturingImage) {
                            handleImageExport(msg.data);
                        } else {
                            handleSave(msg.data);
                        }
                    } else if (msg.event === "exit") {
                        navigate(-1);
                    }
                } catch (e) {
                    logger.error("Error processing diagram:", e);
                    setError("Error processing diagram. Please try again.");
                }
            }
        },
        [isCapturingImage, handleImageExport, handleSave, navigate]
    );

    // Reset states when iframe reloads due to theme change
    useEffect(() => {
        setIsIframeReady(false);
        loadedRef.current = false;
    }, [iframeKey]);

    // Load flowchart XML when data becomes available
    useEffect(() => {
        if (existingFlowchart?.url) {
            loadFlowchartXml();
        }
    }, [existingFlowchart?.url, loadFlowchartXml]);

    // Add message event listener for Draw.io communication
    useEffect(() => {
        window.addEventListener("message", handleMessage);
        return () => {
            window.removeEventListener("message", handleMessage);
        };
    }, [handleMessage]);

    // Force iframe reload on theme change
    useEffect(() => {
        setIframeKey((prev) => prev + 1);
    }, [currentTheme]);



    // Request export when save button is clicked
    const handleSaveClick = useCallback(() => {
        setError(null);
        const iframes = document.getElementsByTagName("iframe");
        for (const iframe of iframes) {
            if (iframe.src.includes("diagrams.net")) {
                iframe.contentWindow?.postMessage(
                    JSON.stringify({
                        action: "export",
                        format: "html",
                        embedImages: true,
                        border: 0,
                    }),
                    "*"
                );
                break;
            }
        }
    }, []);

    // Removed automatic save trigger that was causing issues
    // useEffect(() => {
    //     handleSaveClick();
    // }, [confirmSelectProject, confirmSelectTask]);

    // Update filename when existing flowchart loads
    useEffect(() => {
        if (existingFlowchart?.title) {
            setFlowchartFileName(existingFlowchart.title);
        }
    }, [existingFlowchart?.title]);

    // Reset diagram XML when theme changes to reload with new theme
    useEffect(() => {
        setDiagramXml("");
    }, [iframeKey]);

    useEffect(() => {
        if (isCreatingSuccess || isUpdatingFlowchartSuccess) {
            // Navigate back to flowcharts list
            navigate(`${mainPath}/flowcharts`);
        }
    }, [isCreatingSuccess, isUpdatingFlowchartSuccess, navigate, flowChartId]);

    logger.debug("FlowChart component rendered with flowChartId:", flowChartId, existingFlowchart);

    return (
        <main className="grow dark:bg-gray-900 bg-[#FAFAFA]" style={{ height: "93vh" }}>
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                <div style={{ flex: 1 }}>
                    <DrawIoEmbed
                        key={iframeKey}
                        xml={diagramXml}
                        style={{ width: "100%", height: "100%" }}
                        urlParameters={{
                            embed: "1",
                            spin: "1",
                            proto: "json", // Required for init event
                            picker: "1",
                            grid: "1",
                            toolbar: "1",
                            menubar: "1",
                            libraries: "1",
                            ui: isDarkMode ? "dark" : "kennedy", // Theme setting
                        }}
                        options={{
                            configure: {
                                defaultFormat: "html",
                                enabled: true,
                            },
                        }}
                    />
                    {/*  */}
                    {modalOpen && (
                        <SaveFlowchartModal
                            selectedProject={selectedProject}
                            setSelectedProject={setSelectedProject}
                            selectedTask={selectedTask}
                            setSelectedTask={setSelectedTask}
                            modalOpen={modalOpen}
                            setModalOpen={setModalOpen}
                            setConfirmSelectProject={setConfirmSelectProject}
                            setConfirmSelectTask={setConfirmSelectTask}
                            flowchartFileName={flowchartFileName}
                            setFlowchartFileName={setFlowchartFileName}
                            taskTypeFlow={taskTypeFlow}
                            setTaskTypeFlow={setTaskTypeFlow}
                            isLoading={isCreating || isUpdatingFlowchart || isPendingUpload}
                            onSave={handleActualSave}
                            onCancel={handleCancel}
                            existingFlowchart={existingFlowchart ? {
                                title: existingFlowchart.title,
                                description: existingFlowchart.description,
                                project: existingFlowchart.project?.id || "",
                                tags: existingFlowchart.tags
                            } : null}
                        />
                    )}
                </div>
            </div>
        </main>
    );
};

export default FlowChart;
