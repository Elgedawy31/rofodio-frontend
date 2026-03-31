import axios from "axios";
import Cookies from "js-cookie";
import {
  FileText,
  Image,
  Film,
  Music,
  Archive,
  Code,
  File,
} from "lucide-react";
import {  UpdatePhoneNumberParams, User } from "./utilsTypes";
import showToast from "./showToast"

export const hexToRGB = (h: any) => {
  let r = 0;
  let g = 0;
  let b = 0;
  if (h.length === 4) {
    r = parseInt(h[1] + h[1], 16);
    g = parseInt(h[2] + h[2], 16);
    b = parseInt(h[3] + h[3], 16);
  } else if (h.length === 7) {
    r = parseInt(h[1] + h[2], 16);
    g = parseInt(h[3] + h[4], 16);
    b = parseInt(h[5] + h[6], 16);
  }
  return `${r} ${g} ${b}`;
};

// New color management functions
export const updatePrimaryColor = (colorName: string) => {
  const colorSet = colors[colorName];
  if (!colorSet) return;

  // Update CSS variables with the new color shades in RGB format
  Object.entries(colorSet.shades).forEach(([shade, value]) => {
    const rgb = hexToRGB(value);
    document.documentElement.style.setProperty(`--primary-${shade}`, rgb);
  });

  // Save the color preference
  try {
    let user: { config?: { primary?: string } } = {};
    const userString = localStorage.getItem("user");

    // Check if userString is valid JSON and not HTML
    if (userString && !userString.startsWith("<!DOCTYPE html>")) {
      try {
        user = JSON.parse(userString);
      } catch (e) {
        showToast("Error parsing user data", "error");
        user = {};
      }
    }

    // Ensure user is an object and not a string
    if (typeof user !== "object" || user === null) {
      user = {};
    }

    user.config = {
      ...(user.config || {}),
      primary: colorSet.hex,
    };
    localStorage.setItem("user", JSON.stringify(user));
  } catch (error) {
    showToast("Error saving color preference", "error");
  }
};

export const getUserColorPreference = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user?.config?.primary) return "violet";
    const colorName = Object.entries(colors).find(
      ([_, color]) => color.hex === user?.config?.primary
    )?.[0];
    return colorName || "violet"; // Default to violet if no preference found
  } catch {
    return "violet"; // Default to violet if there's an error
  }
};

// Initialize primary color on app load
export const initializePrimaryColor = () => {
  const colorPreference = getUserColorPreference();
  updatePrimaryColor(colorPreference);
};

export const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const uploadFiles = async (files: File[]) => {
  const formData = new FormData();

  Array.from(files).forEach((file) => {
    formData.append("files", file);
  });

  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/files/upload-file`,
      formData,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    showToast("Error uploading files", "error");
    return err.response?.data || err.message;
  }
};

export function getFileIcon(fileName: string) {
  const extension = fileName?.split(".")?.pop()?.toLowerCase() ?? "";
  switch (extension) {
    case "pdf":
      return <FileText size={24} />;
    case "jpg":
    case "jpeg":
    case "png":
    case "gif":
    case "svg":
      return <Image size={24} />;
    case "mp4":
    case "avi":
    case "mov":
      return <Film size={24} />;
    case "mp3":
    case "wav":
      return <Music size={24} />;
    case "zip":
    case "rar":
      return <Archive size={24} />;
    case "js":
    case "py":
    case "java":
    case "html":
    case "css":
      return <Code size={24} />;
    default:
      return <File size={24} />;
  }
}

export function isImageFile(fileName: string) {
  if (!fileName) return;
  const imageExtensions = ["jpg", "jpeg", "png", "gif", "svg", "webp"];
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
  return imageExtensions.includes(extension);
}

export const truncateMessage = (content = "", maxLength = 30) => {
  if (content?.length <= maxLength) return content;
  return content.substr(0, maxLength).trim() + "...";
};

export const formatMessageTime = (timestamp: string | undefined) => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  let hours = date.getHours();
  const minutes: number = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  const minutesStr = minutes < 10 ? "0" + minutes : String(minutes);
  return `${hours}:${minutesStr} ${ampm}`;
};

export const colors: Record<string, any> = {
  violet: {
    name: "Violet",
    hex: "#8470FF",
    shades: {
      50: "#F1EEFF",
      100: "#E6E1FF",
      200: "#D2CBFF",
      300: "#B7ACFF",
      400: "#9C8CFF",
      500: "#8470FF",
      600: "#755FF8",
      700: "#5D47DE",
      800: "#4634B1",
      900: "#2F227C",
    },
  },
  sky: {
    name: "Sky",
    hex: "#67BFFF",
    shades: {
      50: "#E3F3FF",
      100: "#D1ECFF",
      200: "#B6E1FF",
      300: "#A0D7FF",
      400: "#7BC8FF",
      500: "#67BFFF",
      600: "#56B1F3",
      700: "#3193DA",
      800: "#1C71AE",
      900: "#124D79",
    },
  },
  green: {
    name: "Green",
    hex: "#3EC972",
    shades: {
      50: "#D2FFE2",
      100: "#B1FDCD",
      200: "#8BF0B0",
      300: "#67E294",
      400: "#4BD37D",
      500: "#3EC972",
      600: "#34BD68",
      700: "#239F52",
      800: "#15773A",
      900: "#0F5429",
    },
  },
  red: {
    name: "Red",
    hex: "#FF5656",
    shades: {
      50: "#FFE8E8",
      100: "#FFD1D1",
      200: "#FFB2B2",
      300: "#FF9494",
      400: "#FF7474",
      500: "#FF5656",
      600: "#FA4949",
      700: "#E63939",
      800: "#C52727",
      900: "#941818",
    },
  },
  yellow: {
    name: "Yellow",
    hex: "#F0BB33",
    shades: {
      50: "#FFF2C9",
      100: "#FFE7A0",
      200: "#FFE081",
      300: "#FFD968",
      400: "#F7CD4C",
      500: "#F0BB33",
      600: "#DFAD2B",
      700: "#BC9021",
      800: "#816316",
      900: "#4F3D0E",
    },
  },
  orange: {
    name: "Orange",
    hex: "#FF9F40",
    shades: {
      50: "#FFF0E0",
      100: "#FFE0C2",
      200: "#FFD1A3",
      300: "#FFC285",
      400: "#FFB366",
      500: "#FF9F40",
      600: "#FF8C1A",
      700: "#FA7D00",
      800: "#D66A00",
      900: "#A35300",
    },
  },
  indigo: {
    name: "Indigo",
    hex: "#6610F2",
    shades: {
      50: "#EBE0FF",
      100: "#D4BBFF",
      200: "#BE95FF",
      300: "#A370F7",
      400: "#8540F5",
      500: "#6610F2",
      600: "#520DC2",
      700: "#3D0A91",
      800: "#290661",
      900: "#140330",
    },
  },
  teal: {
    name: "Teal",
    hex: "#20C997",
    shades: {
      50: "#E6FCF5",
      100: "#C3FAE8",
      200: "#96F2D7",
      300: "#63E6BE",
      400: "#38D9A9",
      500: "#20C997",
      600: "#1BA87E",
      700: "#158765",
      800: "#0F664C",
      900: "#0A4533",
    },
  },
};

export const updatePhoneNumber = async ({
  phoneNumber,
  userId,
  forwardingNumber = null,
  action = "assign",
  keepForwardingNumber = false,
}: UpdatePhoneNumberParams) => {
  try {
    const endpoint =
      action === "assign"
        ? "/phone/assign-number"
        : "/phone/revoke-number";

    const payload: {
      userId: string;
      phoneNumber?: string;
      forwardingNumber?: string | number | boolean;
    } = {
      userId, // Required for both assign and revoke
    };

    if (action === "assign") {
      if (phoneNumber) {
        payload.phoneNumber = phoneNumber; // Optional - if not provided, first available number will be used
      }
      if (forwardingNumber) {
        payload.forwardingNumber = forwardingNumber; // Optional
      }
    } else {
      // revoke
      if (phoneNumber) {
        payload.phoneNumber = phoneNumber; // Optional - if not provided, revokes user's current number
      }
      if (keepForwardingNumber) {
        payload.forwardingNumber = true; // Optional - to revoke only the forwarding number
      }
    }

    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}${endpoint}`,
      payload,
      getAuthHeaders()
    );

    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message;
    const errorCode = error.response?.status;

    let userMessage = "An error occurred while updating the phone number.";

    switch (errorCode) {
      case 400:
        userMessage = "Missing required fields. Please check your input.";
        break;
      case 403:
        userMessage =
          "Unauthorized. You do not have permission to manage this user's number.";
        break;
      case 404:
        userMessage = "User not found or no available numbers.";
        break;
      case 409:
        userMessage =
          action === "assign"
            ? "Number assignment conflict. The number may already be assigned."
            : "Number revocation conflict. The number may already be unassigned.";
        break;
      case 500:
        userMessage = "Server error. Please try again later.";
        break;
    }

    return {
      success: false,
      error: userMessage,
      details: errorMessage,
    };
  }
};

export const updateUserProfile = async (
  updatedFields: Record<string, any>,
  userTargetId?: string
): Promise<any> => {

  try {
    const currentUser: User = JSON.parse(localStorage.getItem("user") || "{}");
    const userId: string = userTargetId || currentUser?.id;

    // Update other user fields
    const response = await axios.patch(
      `${import.meta.env.VITE_API_BASE_URL}/users/${userId}`,
      updatedFields,
      getAuthHeaders()
    );
    return response.data;

  } catch (error: any) {
    if (error.status === 401) {
      Cookies.remove("token");
      localStorage.removeItem("dashboardLayouts");
      localStorage.removeItem("user");
    }
    showToast("Error updating user profile", "error");
    throw error;
  }
};


export const countries = [
  { code: "+1", flag: "https://flagcdn.com/us.svg", name: "United States", countryCode: "US" },
  { code: "+1", flag: "https://flagcdn.com/ca.svg", name: "Canada", countryCode: "CA" },
  { code: "+93", flag: "https://flagcdn.com/af.svg", name: "Afghanistan", countryCode: "AF" },
  { code: "+355", flag: "https://flagcdn.com/al.svg", name: "Albania", countryCode: "AL" },
  { code: "+213", flag: "https://flagcdn.com/dz.svg", name: "Algeria", countryCode: "DZ" },
  { code: "+376", flag: "https://flagcdn.com/ad.svg", name: "Andorra", countryCode: "AD" },
  { code: "+244", flag: "https://flagcdn.com/ao.svg", name: "Angola", countryCode: "AO" },
  { code: "+54", flag: "https://flagcdn.com/ar.svg", name: "Argentina", countryCode: "AR" },
  { code: "+374", flag: "https://flagcdn.com/am.svg", name: "Armenia", countryCode: "AM" },
  { code: "+61", flag: "https://flagcdn.com/au.svg", name: "Australia", countryCode: "AU" },
  { code: "+43", flag: "https://flagcdn.com/at.svg", name: "Austria", countryCode: "AT" },
  { code: "+994", flag: "https://flagcdn.com/az.svg", name: "Azerbaijan", countryCode: "AZ" },
  { code: "+973", flag: "https://flagcdn.com/bh.svg", name: "Bahrain", countryCode: "BH" },
  { code: "+880", flag: "https://flagcdn.com/bd.svg", name: "Bangladesh", countryCode: "BD" },
  { code: "+375", flag: "https://flagcdn.com/by.svg", name: "Belarus", countryCode: "BY" },
  { code: "+32", flag: "https://flagcdn.com/be.svg", name: "Belgium", countryCode: "BE" },
  { code: "+501", flag: "https://flagcdn.com/bz.svg", name: "Belize", countryCode: "BZ" },
  { code: "+229", flag: "https://flagcdn.com/bj.svg", name: "Benin", countryCode: "BJ" },
  { code: "+975", flag: "https://flagcdn.com/bt.svg", name: "Bhutan", countryCode: "BT" },
  { code: "+591", flag: "https://flagcdn.com/bo.svg", name: "Bolivia", countryCode: "BO" },
  { code: "+387", flag: "https://flagcdn.com/ba.svg", name: "Bosnia and Herzegovina", countryCode: "BA" },
  { code: "+267", flag: "https://flagcdn.com/bw.svg", name: "Botswana", countryCode: "BW" },
  { code: "+55", flag: "https://flagcdn.com/br.svg", name: "Brazil", countryCode: "BR" },
  { code: "+359", flag: "https://flagcdn.com/bg.svg", name: "Bulgaria", countryCode: "BG" },
  { code: "+226", flag: "https://flagcdn.com/bf.svg", name: "Burkina Faso", countryCode: "BF" },
  { code: "+257", flag: "https://flagcdn.com/bi.svg", name: "Burundi", countryCode: "BI" },
  { code: "+855", flag: "https://flagcdn.com/kh.svg", name: "Cambodia", countryCode: "KH" },
  { code: "+237", flag: "https://flagcdn.com/cm.svg", name: "Cameroon", countryCode: "CM" },
  { code: "+236", flag: "https://flagcdn.com/cf.svg", name: "Central African Republic", countryCode: "CF" },
  { code: "+235", flag: "https://flagcdn.com/td.svg", name: "Chad", countryCode: "TD" },
  { code: "+56", flag: "https://flagcdn.com/cl.svg", name: "Chile", countryCode: "CL" },
  { code: "+86", flag: "https://flagcdn.com/cn.svg", name: "China", countryCode: "CN" },
  { code: "+57", flag: "https://flagcdn.com/co.svg", name: "Colombia", countryCode: "CO" },
  { code: "+269", flag: "https://flagcdn.com/km.svg", name: "Comoros", countryCode: "KM" },
  { code: "+242", flag: "https://flagcdn.com/cg.svg", name: "Congo", countryCode: "CG" },
  { code: "+506", flag: "https://flagcdn.com/cr.svg", name: "Costa Rica", countryCode: "CR" },
  { code: "+385", flag: "https://flagcdn.com/hr.svg", name: "Croatia", countryCode: "HR" },
  { code: "+53", flag: "https://flagcdn.com/cu.svg", name: "Cuba", countryCode: "CU" },
  { code: "+357", flag: "https://flagcdn.com/cy.svg", name: "Cyprus", countryCode: "CY" },
  { code: "+420", flag: "https://flagcdn.com/cz.svg", name: "Czech Republic", countryCode: "CZ" },
  { code: "+45", flag: "https://flagcdn.com/dk.svg", name: "Denmark", countryCode: "DK" },
  { code: "+253", flag: "https://flagcdn.com/dj.svg", name: "Djibouti", countryCode: "DJ" },
  { code: "+20", flag: "https://flagcdn.com/eg.svg", name: "Egypt", countryCode: "EG" },
  { code: "+503", flag: "https://flagcdn.com/sv.svg", name: "El Salvador", countryCode: "SV" },
  { code: "+240", flag: "https://flagcdn.com/gq.svg", name: "Equatorial Guinea", countryCode: "GQ" },
  { code: "+291", flag: "https://flagcdn.com/er.svg", name: "Eritrea", countryCode: "ER" },
  { code: "+372", flag: "https://flagcdn.com/ee.svg", name: "Estonia", countryCode: "EE" },
  { code: "+251", flag: "https://flagcdn.com/et.svg", name: "Ethiopia", countryCode: "ET" },
  { code: "+679", flag: "https://flagcdn.com/fj.svg", name: "Fiji", countryCode: "FJ" },
  { code: "+358", flag: "https://flagcdn.com/fi.svg", name: "Finland", countryCode: "FI" },
  { code: "+33", flag: "https://flagcdn.com/fr.svg", name: "France", countryCode: "FR" },
  { code: "+241", flag: "https://flagcdn.com/ga.svg", name: "Gabon", countryCode: "GA" },
  { code: "+220", flag: "https://flagcdn.com/gm.svg", name: "Gambia", countryCode: "GM" },
  { code: "+995", flag: "https://flagcdn.com/ge.svg", name: "Georgia", countryCode: "GE" },
  { code: "+49", flag: "https://flagcdn.com/de.svg", name: "Germany", countryCode: "DE" },
  { code: "+233", flag: "https://flagcdn.com/gh.svg", name: "Ghana", countryCode: "GH" },
  { code: "+30", flag: "https://flagcdn.com/gr.svg", name: "Greece", countryCode: "GR" },
  { code: "+299", flag: "https://flagcdn.com/gl.svg", name: "Greenland", countryCode: "GL" },
  { code: "+502", flag: "https://flagcdn.com/gt.svg", name: "Guatemala", countryCode: "GT" },
  { code: "+224", flag: "https://flagcdn.com/gn.svg", name: "Guinea", countryCode: "GN" },
  { code: "+245", flag: "https://flagcdn.com/gw.svg", name: "Guinea-Bissau", countryCode: "GW" },
  { code: "+592", flag: "https://flagcdn.com/gy.svg", name: "Guyana", countryCode: "GY" },
  { code: "+509", flag: "https://flagcdn.com/ht.svg", name: "Haiti", countryCode: "HT" },
  { code: "+504", flag: "https://flagcdn.com/hn.svg", name: "Honduras", countryCode: "HN" },
  { code: "+852", flag: "https://flagcdn.com/hk.svg", name: "Hong Kong", countryCode: "HK" },
  { code: "+36", flag: "https://flagcdn.com/hu.svg", name: "Hungary", countryCode: "HU" },
  { code: "+354", flag: "https://flagcdn.com/is.svg", name: "Iceland", countryCode: "IS" },
  { code: "+91", flag: "https://flagcdn.com/in.svg", name: "India", countryCode: "IN" },
  { code: "+62", flag: "https://flagcdn.com/id.svg", name: "Indonesia", countryCode: "ID" },
  { code: "+98", flag: "https://flagcdn.com/ir.svg", name: "Iran", countryCode: "IR" },
  { code: "+964", flag: "https://flagcdn.com/iq.svg", name: "Iraq", countryCode: "IQ" },
  { code: "+353", flag: "https://flagcdn.com/ie.svg", name: "Ireland", countryCode: "IE" },
  { code: "+972", flag: "https://flagcdn.com/il.svg", name: "Israel", countryCode: "IL" },
  { code: "+39", flag: "https://flagcdn.com/it.svg", name: "Italy", countryCode: "IT" },
  { code: "+81", flag: "https://flagcdn.com/jp.svg", name: "Japan", countryCode: "JP" },
  { code: "+962", flag: "https://flagcdn.com/jo.svg", name: "Jordan", countryCode: "JO" },
  { code: "+7", flag: "https://flagcdn.com/kz.svg", name: "Kazakhstan", countryCode: "KZ" },
  { code: "+254", flag: "https://flagcdn.com/ke.svg", name: "Kenya", countryCode: "KE" },
  { code: "+965", flag: "https://flagcdn.com/kw.svg", name: "Kuwait", countryCode: "KW" },
  { code: "+996", flag: "https://flagcdn.com/kg.svg", name: "Kyrgyzstan", countryCode: "KG" },
  { code: "+856", flag: "https://flagcdn.com/la.svg", name: "Laos", countryCode: "LA" },
  { code: "+371", flag: "https://flagcdn.com/lv.svg", name: "Latvia", countryCode: "LV" },
  { code: "+961", flag: "https://flagcdn.com/lb.svg", name: "Lebanon", countryCode: "LB" },
  { code: "+266", flag: "https://flagcdn.com/ls.svg", name: "Lesotho", countryCode: "LS" },
  { code: "+231", flag: "https://flagcdn.com/lr.svg", name: "Liberia", countryCode: "LR" },
  { code: "+218", flag: "https://flagcdn.com/ly.svg", name: "Libya", countryCode: "LY" },
  { code: "+423", flag: "https://flagcdn.com/li.svg", name: "Liechtenstein", countryCode: "LI" },
  { code: "+370", flag: "https://flagcdn.com/lt.svg", name: "Lithuania", countryCode: "LT" },
  { code: "+352", flag: "https://flagcdn.com/lu.svg", name: "Luxembourg", countryCode: "LU" },
  { code: "+853", flag: "https://flagcdn.com/mo.svg", name: "Macau", countryCode: "MO" },
  { code: "+389", flag: "https://flagcdn.com/mk.svg", name: "Macedonia", countryCode: "MK" },
  { code: "+261", flag: "https://flagcdn.com/mg.svg", name: "Madagascar", countryCode: "MG" },
  { code: "+265", flag: "https://flagcdn.com/mw.svg", name: "Malawi", countryCode: "MW" },
  { code: "+60", flag: "https://flagcdn.com/my.svg", name: "Malaysia", countryCode: "MY" },
  { code: "+960", flag: "https://flagcdn.com/mv.svg", name: "Maldives", countryCode: "MV" },
  { code: "+223", flag: "https://flagcdn.com/ml.svg", name: "Mali", countryCode: "ML" },
  { code: "+356", flag: "https://flagcdn.com/mt.svg", name: "Malta", countryCode: "MT" },
  { code: "+222", flag: "https://flagcdn.com/mr.svg", name: "Mauritania", countryCode: "MR" },
  { code: "+230", flag: "https://flagcdn.com/mu.svg", name: "Mauritius", countryCode: "MU" },
  { code: "+52", flag: "https://flagcdn.com/mx.svg", name: "Mexico", countryCode: "MX" },
  { code: "+373", flag: "https://flagcdn.com/md.svg", name: "Moldova", countryCode: "MD" },
  { code: "+377", flag: "https://flagcdn.com/mc.svg", name: "Monaco", countryCode: "MC" },
  { code: "+976", flag: "https://flagcdn.com/mn.svg", name: "Mongolia", countryCode: "MN" },
  { code: "+382", flag: "https://flagcdn.com/me.svg", name: "Montenegro", countryCode: "ME" },
  { code: "+212", flag: "https://flagcdn.com/ma.svg", name: "Morocco", countryCode: "MA" },
  { code: "+258", flag: "https://flagcdn.com/mz.svg", name: "Mozambique", countryCode: "MZ" },
  { code: "+95", flag: "https://flagcdn.com/mm.svg", name: "Myanmar", countryCode: "MM" },
  { code: "+264", flag: "https://flagcdn.com/na.svg", name: "Namibia", countryCode: "NA" },
  { code: "+977", flag: "https://flagcdn.com/np.svg", name: "Nepal", countryCode: "NP" },
  { code: "+31", flag: "https://flagcdn.com/nl.svg", name: "Netherlands", countryCode: "NL" },
  { code: "+64", flag: "https://flagcdn.com/nz.svg", name: "New Zealand", countryCode: "NZ" },
  { code: "+505", flag: "https://flagcdn.com/ni.svg", name: "Nicaragua", countryCode: "NI" },
  { code: "+227", flag: "https://flagcdn.com/ne.svg", name: "Niger", countryCode: "NE" },
  { code: "+234", flag: "https://flagcdn.com/ng.svg", name: "Nigeria", countryCode: "NG" },
  { code: "+850", flag: "https://flagcdn.com/kp.svg", name: "North Korea", countryCode: "KP" },
  { code: "+47", flag: "https://flagcdn.com/no.svg", name: "Norway", countryCode: "NO" },
  { code: "+968", flag: "https://flagcdn.com/om.svg", name: "Oman", countryCode: "OM" },
  { code: "+92", flag: "https://flagcdn.com/pk.svg", name: "Pakistan", countryCode: "PK" },
  { code: "+970", flag: "https://flagcdn.com/ps.svg", name: "Palestine", countryCode: "PS" },
  { code: "+507", flag: "https://flagcdn.com/pa.svg", name: "Panama", countryCode: "PA" },
  { code: "+675", flag: "https://flagcdn.com/pg.svg", name: "Papua New Guinea", countryCode: "PG" },
  { code: "+595", flag: "https://flagcdn.com/py.svg", name: "Paraguay", countryCode: "PY" },
  { code: "+51", flag: "https://flagcdn.com/pe.svg", name: "Peru", countryCode: "PE" },
  { code: "+63", flag: "https://flagcdn.com/ph.svg", name: "Philippines", countryCode: "PH" },
  { code: "+48", flag: "https://flagcdn.com/pl.svg", name: "Poland", countryCode: "PL" },
  { code: "+351", flag: "https://flagcdn.com/pt.svg", name: "Portugal", countryCode: "PT" },
  { code: "+974", flag: "https://flagcdn.com/qa.svg", name: "Qatar", countryCode: "QA" },
  { code: "+40", flag: "https://flagcdn.com/ro.svg", name: "Romania", countryCode: "RO" },
  { code: "+7", flag: "https://flagcdn.com/ru.svg", name: "Russia", countryCode: "RU" },
  { code: "+250", flag: "https://flagcdn.com/rw.svg", name: "Rwanda", countryCode: "RW" },
  { code: "+966", flag: "https://flagcdn.com/sa.svg", name: "Saudi Arabia", countryCode: "SA" },
  { code: "+221", flag: "https://flagcdn.com/sn.svg", name: "Senegal", countryCode: "SN" },
  { code: "+381", flag: "https://flagcdn.com/rs.svg", name: "Serbia", countryCode: "RS" },
  { code: "+65", flag: "https://flagcdn.com/sg.svg", name: "Singapore", countryCode: "SG" },
  { code: "+421", flag: "https://flagcdn.com/sk.svg", name: "Slovakia", countryCode: "SK" },
  { code: "+386", flag: "https://flagcdn.com/si.svg", name: "Slovenia", countryCode: "SI" },
  { code: "+252", flag: "https://flagcdn.com/so.svg", name: "Somalia", countryCode: "SO" },
  { code: "+27", flag: "https://flagcdn.com/za.svg", name: "South Africa", countryCode: "ZA" },
  { code: "+82", flag: "https://flagcdn.com/kr.svg", name: "South Korea", countryCode: "KR" },
  { code: "+211", flag: "https://flagcdn.com/ss.svg", name: "South Sudan", countryCode: "SS" },
  { code: "+34", flag: "https://flagcdn.com/es.svg", name: "Spain", countryCode: "ES" },
  { code: "+94", flag: "https://flagcdn.com/lk.svg", name: "Sri Lanka", countryCode: "LK" },
  { code: "+249", flag: "https://flagcdn.com/sd.svg", name: "Sudan", countryCode: "SD" },
  { code: "+597", flag: "https://flagcdn.com/sr.svg", name: "Suriname", countryCode: "SR" },
  { code: "+46", flag: "https://flagcdn.com/se.svg", name: "Sweden", countryCode: "SE" },
  { code: "+41", flag: "https://flagcdn.com/ch.svg", name: "Switzerland", countryCode: "CH" },
  { code: "+963", flag: "https://flagcdn.com/sy.svg", name: "Syria", countryCode: "SY" },
  { code: "+886", flag: "https://flagcdn.com/tw.svg", name: "Taiwan", countryCode: "TW" },
  { code: "+992", flag: "https://flagcdn.com/tj.svg", name: "Tajikistan", countryCode: "TJ" },
  { code: "+255", flag: "https://flagcdn.com/tz.svg", name: "Tanzania", countryCode: "TZ" },
  { code: "+66", flag: "https://flagcdn.com/th.svg", name: "Thailand", countryCode: "TH" },
  { code: "+228", flag: "https://flagcdn.com/tg.svg", name: "Togo", countryCode: "TG" },
  { code: "+216", flag: "https://flagcdn.com/tn.svg", name: "Tunisia", countryCode: "TN" },
  { code: "+90", flag: "https://flagcdn.com/tr.svg", name: "Turkey", countryCode: "TR" },
  { code: "+993", flag: "https://flagcdn.com/tm.svg", name: "Turkmenistan", countryCode: "TM" },
  { code: "+256", flag: "https://flagcdn.com/ug.svg", name: "Uganda", countryCode: "UG" },
  { code: "+380", flag: "https://flagcdn.com/ua.svg", name: "Ukraine", countryCode: "UA" },
  { code: "+971", flag: "https://flagcdn.com/ae.svg", name: "United Arab Emirates", countryCode: "AE" },
  { code: "+44", flag: "https://flagcdn.com/gb.svg", name: "United Kingdom", countryCode: "GB" },
  { code: "+1", flag: "https://flagcdn.com/us.svg", name: "United States", countryCode: "US" },
  { code: "+598", flag: "https://flagcdn.com/uy.svg", name: "Uruguay", countryCode: "UY" },
  { code: "+998", flag: "https://flagcdn.com/uz.svg", name: "Uzbekistan", countryCode: "UZ" },
  { code: "+58", flag: "https://flagcdn.com/ve.svg", name: "Venezuela", countryCode: "VE" },
  { code: "+84", flag: "https://flagcdn.com/vn.svg", name: "Vietnam", countryCode: "VN" },
  { code: "+967", flag: "https://flagcdn.com/ye.svg", name: "Yemen", countryCode: "YE" },
  { code: "+260", flag: "https://flagcdn.com/zm.svg", name: "Zambia", countryCode: "ZM" },
  { code: "+263", flag: "https://flagcdn.com/zw.svg", name: "Zimbabwe", countryCode: "ZW" }
];

export function getFlagUrlByPhone(phone: string | undefined): string {
  if (!phone) return "https://flagcdn.com/un.svg"; // “unknown” world icon
  const country = countries.find(c => phone.startsWith(c.code));
  return country?.flag ?? "https://flagcdn.com/un.svg";
}

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });
};

export const formatTime = (dateString: string) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  return new Intl.DateTimeFormat("en-US", {
    month: "short", // Short month name (e.g., Jan)
    day: "2-digit", // Day with two digits
    year: "numeric", // Full numeric year
    hour: "2-digit", // Hour in 2-digit format
    minute: "2-digit", // Minutes in 2-digit format
    hour12: true, // Use 12-hour time format
  }).format(date);
};

export const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
};

export const validatePhoneNumber = (number: string) => {
  if (!number) return true; // Allow empty for optional numbers
  const phoneRegex = /^\+?[1-9][0-9]{1,14}$/;
  return phoneRegex.test(number.replace(/[\s-]/g, ""));
};

export const getChatsStatus = () => {
  try {
    const storedData = window.localStorage.getItem("messagesNotifications");
    // Return parsed data if it exists, otherwise return a safe default (e.g., null or {})
    return storedData ? JSON.parse(storedData) : null;
  } catch (error) {
    showToast("Failed to parse messagesNotifications", "error");
    // Return a safe default (e.g., null, {}, or a fallback structure)
    return null;
  }
};
