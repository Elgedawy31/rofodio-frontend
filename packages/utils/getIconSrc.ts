export const getIconSrc = (
  fileName: string | undefined
): string | undefined => {
  if (!fileName) return undefined;

  // Mapping of file extensions to SVG file names
  const extensionMapping: Record<string, string> = {
    pdf: "pdf",
    doc: "doc",
    docx: "doc",
    xls: "xls",
    xlsx: "xls",
    txt: "txt",
    jpg: "jpg",
    jpeg: "jpg",
    png: "png",
    gif: "gif",
    svg: "svg",
    mp4: "mp4",
    mp3: "mp3",
    avi: "avi",
    mkv: "mkv",
    flv: "flv",
    css: "css",
    js: "js",
    html: "html",
    zip: "zip",
    rar: "rar",
    eps: "eps",
    ai: "ai",
    ppt: "ppt",
    pptx: "ppt",
    ics: "ics",
    csv: "csv",
    json: "json",
    xml: "xml",
    // Add other extensions based on your file set
  };

  // Extract the file extension
  const extension = fileName?.split(".").pop()?.toLowerCase() || "";

  // Look up the icon file name
  if (extension && extensionMapping[extension]) {
    return `/media/files-icons/${extensionMapping[extension]}-svgrepo-com.svg`;
  }

  // Default icon if no match is found
  return "/media/files-icons/default-svgrepo-com.svg";
};
