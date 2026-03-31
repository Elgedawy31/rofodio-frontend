export function updateImageSrcFromString(htmlString: string) {
  // Create a temporary DOM element to parse the HTML string
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = htmlString; // Parse the HTML string

  // Select all elements with the `data-url` attribute
  const elementsWithDataUrl = tempDiv.querySelectorAll("[data-url]");

  elementsWithDataUrl.forEach((element) => {
    const dataUrl = element.getAttribute("data-url"); // Get the `data-url`
    const dataPreviewWidth = element.getAttribute("data-preview-width"); // Get the `data-url`

    // Find the img tag within the element
    const img = element.querySelector("img");
    if (img && dataUrl) {
      img.setAttribute("src", dataUrl); // Set the `src` attribute
      if (dataPreviewWidth) {
        img.setAttribute("width", dataPreviewWidth); // Set the `width` attribute
      } else {
        img.setAttribute("width", "471"); // Set the `width` attribute
      }
    }
  });

  // Return the updated HTML string as it was given
  return tempDiv.innerHTML.trim();
}
