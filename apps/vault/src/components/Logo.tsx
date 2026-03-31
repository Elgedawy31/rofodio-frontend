import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useUser';
import showToast from '@/components/showToast';
import { uploadFiles } from '@/utils/General';
import api from '@/lib/axios';

interface LogoComponentProps {
  className?: string;
}

function Logo({ className = '' }: LogoComponentProps) {
  const [logoUrl, setLogoUrl] = useState('/defaultLogo.svg');
  const { data: user } = useAuth();

  const fetchLogo = async () => {
    try {
      const response = await api.get(`/site/logo`);
      const logo = response.data.logo;
      localStorage.setItem('logoUrl', JSON.stringify(logo));
      setLogoUrl(logo);
    } catch (error) {
      showToast('Failed to fetch logo', 'error');
    }
  };

  useEffect(() => {
    const storedLogo = localStorage.getItem('logoUrl');

    if (storedLogo) {
      try {
        setLogoUrl(JSON.parse(storedLogo));
      } catch (err: any) {
        showToast('Failed to parse logo', 'error');
        fetchLogo();
      }
    } else {
      fetchLogo();
    }
  }, []);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const uploadedFiles = await uploadFiles([file]); // Pass as array since uploadFiles expects array

        if (Array.isArray(uploadedFiles) && uploadedFiles.length > 0) {
          // Use first file's name
          await api.patch('/site/logo', { logo: uploadedFiles[0].name });

          // Fetch updated logo URL
          const logoResponse = await api.get('/site/logo');
          localStorage.setItem('logoUrl', JSON.stringify(logoResponse.data.logo));

          setLogoUrl(logoResponse.data.logo);
        }
      } catch (error) {
        showToast('Failed to update logo', 'error');
      }
    }
  };

  return (
    <div className={`flex items-center ${className}`}>
      <img
        src={logoUrl || '/defaultLogo.svg'}
        alt="Logo"
        className="w-12 h-12 object-contain rounded-full"
        onClick={() =>
          user?.administrator ? document.getElementById('logoInput')?.click() : undefined
        }
      />

      {/* Hidden file input */}
      {user?.administrator && (
        <input
          type="file"
          id="logoInput"
          className="hidden"
          accept="image/*"
          onChange={handleLogoChange}
        />
      )}
    </div>
  );
}

export default Logo;
