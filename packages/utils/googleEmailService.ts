import axios from "axios";

/**
 * Sends an email with calendar invitation via Google Gmail API
 * @param {Object} params Configuration parameters
 * @param {Object} params.account Google account info (email, name, token)
 * @param {string} params.title Event/appointment title
 * @param {string} params.startTime ISO string of start time
 * @param {string} params.endTime ISO string of end time
 * @param {string} params.description Event/appointment description
 * @param {Array<string>} params.recipients Array of recipient email addresses
 * @param {string} params.icsContent Optional ICS calendar content to attach
 * @param {string} params.emailType Type of email ('event' or 'appointment')
 * @returns {Promise} Promise resolving to the API response
 */
interface GoogleAccount {
  email: string;
  name: string;
  token: string;
}

interface SendGoogleEmailParams {
  account: GoogleAccount;
  title: string;
  startTime: string;
  endTime: string;
  description: string;
  recipients: string[];
  icsContent?: string;
  emailType?: string;
}

export const sendGoogleEmail = async ({
  account,
  title,
  startTime,
  endTime,
  description,
  recipients,
  icsContent,
  emailType = "event",
}: SendGoogleEmailParams) => {
  if (!account?.token) {
    throw new Error("No valid token found for selected account");
  }

  if (!recipients || recipients.length === 0) {
    throw new Error("No recipients specified");
  }

  // Generate email HTML body
  const emailBody = `
    <html>
        <body>
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #4F46E5;">${emailType === "appointment" ? "Appointment" : "Calendar Event"} Invitation</h2>
                
                <div style="background-color: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="margin-top: 0;">${title}</h3>
                    <p style="color: #374151;"><strong>When:</strong> ${new Date(startTime).toLocaleString()} - ${new Date(endTime).toLocaleString()}</p>
                    <p style="color: #374151;"><strong>Organizer:</strong> ${account.name}</p>
                    ${description ? `<p style="color: #374151;"><strong>Description:</strong> ${description}</p>` : ""}
                </div>

                <p style="color: #6B7280;">
                  ${emailType === "appointment" 
                    ? "To add this appointment to your calendar, please use the attached calendar invitation."
                    : "This event has been added to your Google Calendar."}
                </p>
                
                <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #E5E7EB;">
                    <p style="color: #9CA3AF; font-size: 14px;">This is an automated notification. Please do not reply directly to this email.</p>
                </div>
            </div>
        </body>
    </html>
  `;

  // Create email content
  let emailContent;
  
  if (icsContent) {
    // Multi-part email with ICS attachment for appointments
    emailContent = [
      "MIME-Version: 1.0",
      `Content-Type: multipart/mixed; boundary="${emailType}_invitation"`,
      `From: ${account.name} <${account.email}>`,
      `To: ${recipients.join(", ")}`,
      `Subject: ${emailType === "appointment" ? "Invitation: " : "Calendar Event: "} ${title}`,
      "",
      `--${emailType}_invitation`,
      "Content-Type: text/html; charset=utf-8",
      "",
      emailBody,
      "",
      `--${emailType}_invitation`,
      "Content-Type: text/calendar; charset=utf-8; method=REQUEST",
      "Content-Transfer-Encoding: 7bit",
      "",
      icsContent,
      "",
      `--${emailType}_invitation--`,
    ].join("\r\n");
  } else {
    // Simple HTML email for events
    emailContent = [
      "MIME-Version: 1.0",
      `Content-Type: multipart/mixed; boundary="${emailType}_notification"`,
      `From: ${account.name} <${account.email}>`,
      `To: ${recipients.join(", ")}`,
      `Subject: Calendar Event: ${title}`,
      "",
      `--${emailType}_notification`,
      "Content-Type: text/html; charset=utf-8",
      "",
      emailBody,
      "",
      `--${emailType}_notification--`,
    ].join("\r\n");
  }

  // Send the email via Gmail API
  return axios.post(
    "https://www.googleapis.com/gmail/v1/users/me/messages/send",
    {
      raw: btoa(emailContent)
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, ""),
    },
    {
      headers: {
        Authorization: `Bearer ${account.token}`,
        "Content-Type": "application/json",
      },
    }
  );
};