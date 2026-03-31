/**
 * Custom implementation of dom-helpers functions to fix the missing dependency issue
 */

/**
 * Adds a class to an element
 * @param element The DOM element
 * @param className The class name to add
 */
export function addClass(element: Element | null, className: string): void {
  if (!element || !className) return;

  // Check if the browser supports classList
  if (element.classList) {
    element.classList.add(className);
  } else {
    // Fallback for older browsers
    if (!hasClass(element, className)) {
      element.className = element.className + " " + className;
    }
  }
}

/**
 * Removes a class from an element
 * @param element The DOM element
 * @param className The class name to remove
 */
export function removeClass(element: Element | null, className: string): void {
  if (!element || !className) return;

  // Check if the browser supports classList
  if (element.classList) {
    element.classList.remove(className);
  } else {
    // Fallback for older browsers
    if (hasClass(element, className)) {
      const regExp = new RegExp("(^|\\s)" + className + "(\\s|$)", "g");
      element.className = element.className.replace(regExp, " ").trim();
    }
  }
}

/**
 * Checks if an element has a specific class
 * @param element The DOM element
 * @param className The class name to check
 * @returns True if the element has the class, false otherwise
 */
function hasClass(element: Element, className: string): boolean {
  if (element.classList) {
    return element.classList.contains(className);
  } else {
    return new RegExp("(^| )" + className + "( |$)", "gi").test(element.className);
  }
}

export function decodeHTML(html: string): string {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}
