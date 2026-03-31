import showToast from '@/components/showToast';
import api from '@/lib/axios';

import excelImg from '@/assets/excel-img.svg';
import pdfImg from '@assets/pdf.svg';
import wordImg from '@assets/word.svg';
import sheetImg from '@assets/sheet.svg';
import audioImg from '@assets/audio.svg';
import videoImg from '@assets/video.svg';
import photoImg from '@assets/photo.svg';
import imageImg from '@assets/image.svg';
import pptImg from '@/assets/pptx.svg';
import defaultImg from '@/assets/def-file.svg';

export function hexToRGB(hex: string): string {
  // Remove the hash if it's there
  hex = hex.replace(/^#/, '');

  // Parse r, g, b values
  let r: number, g: number, b: number;

  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16);
    g = parseInt(hex[1] + hex[1], 16);
    b = parseInt(hex[2] + hex[2], 16);
  } else if (hex.length === 6) {
    r = parseInt(hex.slice(0, 2), 16);
    g = parseInt(hex.slice(2, 4), 16);
    b = parseInt(hex.slice(4, 6), 16);
  } else {
    throw new Error('Invalid hex color');
  }

  return `${r}, ${g}, ${b}`;
}

export const colors: Record<string, any> = {
  violet: {
    name: 'Violet',
    hex: '#8470FF',
    shades: {
      50: '#F1EEFF',
      100: '#E6E1FF',
      200: '#D2CBFF',
      300: '#B7ACFF',
      400: '#9C8CFF',
      500: '#8470FF',
      600: '#755FF8',
      700: '#5D47DE',
      800: '#4634B1',
      900: '#2F227C',
    },
  },
  sky: {
    name: 'Sky',
    hex: '#67BFFF',
    shades: {
      50: '#E3F3FF',
      100: '#D1ECFF',
      200: '#B6E1FF',
      300: '#A0D7FF',
      400: '#7BC8FF',
      500: '#67BFFF',
      600: '#56B1F3',
      700: '#3193DA',
      800: '#1C71AE',
      900: '#124D79',
    },
  },
  green: {
    name: 'Green',
    hex: '#3EC972',
    shades: {
      50: '#D2FFE2',
      100: '#B1FDCD',
      200: '#8BF0B0',
      300: '#67E294',
      400: '#4BD37D',
      500: '#3EC972',
      600: '#34BD68',
      700: '#239F52',
      800: '#15773A',
      900: '#0F5429',
    },
  },
  red: {
    name: 'Red',
    hex: '#FF5656',
    shades: {
      50: '#FFE8E8',
      100: '#FFD1D1',
      200: '#FFB2B2',
      300: '#FF9494',
      400: '#FF7474',
      500: '#FF5656',
      600: '#FA4949',
      700: '#E63939',
      800: '#C52727',
      900: '#941818',
    },
  },
  yellow: {
    name: 'Yellow',
    hex: '#F0BB33',
    shades: {
      50: '#FFF2C9',
      100: '#FFE7A0',
      200: '#FFE081',
      300: '#FFD968',
      400: '#F7CD4C',
      500: '#F0BB33',
      600: '#DFAD2B',
      700: '#BC9021',
      800: '#816316',
      900: '#4F3D0E',
    },
  },
  orange: {
    name: 'Orange',
    hex: '#FF9F40',
    shades: {
      50: '#FFF0E0',
      100: '#FFE0C2',
      200: '#FFD1A3',
      300: '#FFC285',
      400: '#FFB366',
      500: '#FF9F40',
      600: '#FF8C1A',
      700: '#FA7D00',
      800: '#D66A00',
      900: '#A35300',
    },
  },
  indigo: {
    name: 'Indigo',
    hex: '#6610F2',
    shades: {
      50: '#EBE0FF',
      100: '#D4BBFF',
      200: '#BE95FF',
      300: '#A370F7',
      400: '#8540F5',
      500: '#6610F2',
      600: '#520DC2',
      700: '#3D0A91',
      800: '#290661',
      900: '#140330',
    },
  },
  teal: {
    name: 'Teal',
    hex: '#20C997',
    shades: {
      50: '#E6FCF5',
      100: '#C3FAE8',
      200: '#96F2D7',
      300: '#63E6BE',
      400: '#38D9A9',
      500: '#20C997',
      600: '#1BA87E',
      700: '#158765',
      800: '#0F664C',
      900: '#0A4533',
    },
  },
};

// New color management functions
export const updatePrimaryColor = (colorName: string) => {
  const colorSet = colors[colorName];
  if (!colorSet) return;

  // Update CSS variables with the new color shades in RGB format
  Object.entries(colorSet.shades).forEach(([shade, value]) => {
    const rgb = hexToRGB(value as string);
    document.documentElement.style.setProperty(`--primary-${shade}`, rgb);
  });

  // Save the color preference
  try {
    let user: { config?: { primary?: string } } = {};
    const userString = localStorage.getItem('user');

    // Check if userString is valid JSON and not HTML
    if (userString && !userString.startsWith('<!DOCTYPE html>')) {
      try {
        user = JSON.parse(userString);
      } catch (e) {
        // showToast("Error parsing user data", "error");
        user = {};
      }
    }

    // Ensure user is an object and not a string
    if (typeof user !== 'object' || user === null) {
      user = {};
    }

    user.config = {
      ...(user.config || {}),
      primary: colorSet.hex,
    };
    localStorage.setItem('user', JSON.stringify(user));
  } catch (error) {
    // showToast("Error saving color preference", "error");
  }
};

export const getUserColorPreference = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user?.config?.primary) return 'violet';
    const colorName = Object.entries(colors).find(
      ([_, color]) => color.hex === user?.config?.primary
    )?.[0];
    return colorName || 'violet'; // Default to violet if no preference found
  } catch {
    return 'violet'; // Default to violet if there's an error
  }
};

// Initialize primary color on app load
export const initializePrimaryColor = () => {
  const colorPreference = getUserColorPreference();
  updatePrimaryColor(colorPreference);
};

export const uploadFiles = async (files: File[]) => {
  const formData = new FormData();

  Array.from(files).forEach(file => {
    formData.append('files', file);
  });

  try {
    const response = await api.post('/files/upload-file', formData);
    return response.data;
  } catch (err: any) {
    showToast('Error uploading files', 'error');
    return err.response?.data || err.message;
  }
};

export const mapFileImg = (fileType: string, view?: 'list' | 'grid') => {
  switch (fileType) {
    case 'pdf':
      return pdfImg;
    case 'word':
      return wordImg;
    case 'sheet':
      return sheetImg;
    case 'ppt':
      return pptImg;
    case 'excel':
      return excelImg;
    case 'audio':
      return audioImg;
    case 'video':
      return videoImg;
    case 'image':
      if (view === 'list') {
        return imageImg;
      } else {
        return photoImg;
      }
    default:
      return defaultImg;
  }
};
