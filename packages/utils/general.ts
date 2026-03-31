interface SenderInfo {
  name: string | null;
  email: string;
}

export const getSenderName = (from: string): SenderInfo => {
  // console.log(from);
  const match = from.match(/^(?:"([^"]+?)"\s)?<?([^>]+?)>?$/);
  if (match) {
    return {
      name: match[1] || null,
      email: match[2],
    };
  }
  return {
    name: "UNKNOWN",
    email: "UNKNOWN",
  };
};

export const parseRecipients = (args: string): SenderInfo[] => {
  const arr = args.split(",").map((arg) => {
    arg = arg.trim();
    return getSenderName(arg);
  });
  return arr;
};

export const formatHtmlForEmail = (content: string): string => {
  // Base styles that will be inlined by juice
  const baseStyles = `
    <style>
      /* Text alignment */
      [style*="text-align: center"] {
        text-align: center !important;
        display: block !important;
      }
      [style*="text-align: right"] {
        text-align: right !important;
        display: block !important;
      }
      [style*="text-align: justify"] {
        text-align: justify !important;
        display: block !important;
      }
      
      /* Make sure block elements preserve alignment */
      p, div, h1, h2, h3, h4, h5, h6 {
        display: block !important;
        clear: both !important;
      }
      
      /* Images in alignments */
      [style*="text-align: center"] img {
        margin-left: auto !important;
        margin-right: auto !important;
        display: block !important;
      }
      [style*="text-align: right"] img {
        margin-left: auto !important;
        margin-right: 0 !important;
        display: block !important;
      }
      
      /* General email styles */
      body {
        margin: 0;
        padding: 0;
        font-family: Arial, Helvetica, sans-serif;
        line-height: 1.6;
      }
      
      img {
        max-width: 100% !important;
        height: auto !important;
      }
      
      /* Lists */
      ul, ol {
        padding-left: 40px !important;
      }
    </style>
  `;

  // Add mso conditionals for Outlook
  const outlookWrapper = `
    <!--[if mso]>
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="mso-line-height-rule: exactly;">
    <![endif]-->
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 100%; min-width: 100%; width: 100%;">
        ${baseStyles}
        ${content}
      </div>
    <!--[if mso]>
        </td>
      </tr>
    </table>
    <![endif]-->
  `;

  return outlookWrapper;
};
