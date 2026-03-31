import { useState } from 'react';
import { Search, ChevronRight, Eye, EyeOff, Copy, Trash, SlidersHorizontal } from 'lucide-react';
import courseraLogo from '@/assets/platforms-logos/coursera-logo.png';
import dropboxLogo from '@/assets/platforms-logos/dropbox-logo.png';
import facebookLogo from '@/assets/platforms-logos/facebook-logo.png';
import instagramLogo from '@/assets/platforms-logos/instagram-logo.png';
import netflixLogo from '@/assets/platforms-logos/netflix-logo.png';
import spotifyLogo from '@/assets/platforms-logos/spotify-logo.png';
import twitterLogo from '@/assets/platforms-logos/twitter-logo.png';

const SavedPasswords = () => {
  // State to track which password items are expanded
  const [expandedItems, setExpandedItems] = useState<number[]>([]);
  // State to track which passwords are visible
  const [visiblePasswords, setVisiblePasswords] = useState<number[]>([]);

  // Sample data for saved passwords
  const savedPasswords = [
    {
      id: 1,
      name: 'Coursera.org',
      icon: courseraLogo,
      username: 'user@example.com',
      password: '••••••••••••',
      actualPassword: 'Password123',
      url: 'https://coursera.org',
      lastUpdated: '2 months ago',
    },
    {
      id: 2,
      name: 'Instagram',
      icon: instagramLogo,
      username: 'username123',
      password: '••••••••',
      actualPassword: 'Insta2023!',
      url: 'https://instagram.com',
      lastUpdated: '1 month ago',
    },
    {
      id: 3,
      name: 'Facebook',
      icon: facebookLogo,
      username: 'user.name',
      password: '•••••••••',
      actualPassword: 'FB@secure',
      url: 'https://facebook.com',
      lastUpdated: '3 weeks ago',
    },
    {
      id: 4,
      name: 'Twitter',
      icon: twitterLogo,
      username: 'tweet_user',
      password: '•••••••••••',
      actualPassword: 'TweetSecure!',
      url: 'https://twitter.com',
      lastUpdated: '1 week ago',
    },
    {
      id: 5,
      name: 'Dropbox',
      icon: dropboxLogo,
      username: 'drop.user',
      password: '••••••••',
      actualPassword: 'Dr0pB0x!',
      url: 'https://dropbox.com',
      lastUpdated: '5 days ago',
    },
    {
      id: 6,
      name: 'Spotify',
      icon: spotifyLogo,
      username: 'music_lover',
      password: '•••••••••',
      actualPassword: 'Music2023!',
      url: 'https://spotify.com',
      lastUpdated: '2 days ago',
    },
    {
      id: 7,
      name: 'Netflix',
      icon: netflixLogo,
      username: 'netflix_user',
      password: '••••••••••',
      actualPassword: 'NetflixAndChill',
      url: 'https://netflix.com',
      lastUpdated: 'Yesterday',
    },
  ];

  // Toggle expanded state for a password item
  const toggleExpand = (id: number) => {
    setExpandedItems(prev =>
      prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
    );
  };

  // Toggle password visibility
  const togglePasswordVisibility = (id: number) => {
    setVisiblePasswords(prev =>
      prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
    );
  };

  // Copy to clipboard function
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Your Saved Passwords</h2>
        <div className="relative w-full max-w-sm">
          <div className="flex items-center w-full rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 shadow-sm">
            <Search size={18} className="text-gray-400 mr-2" />
            <input
              type="text"
              placeholder="Search"
              // value={search}
              //onChange={e => setSearch(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-gray-600 dark:text-gray-300 placeholder-gray-400 dark:placeholder-gray-500 text-sm"
            />
            <SlidersHorizontal size={18} className="text-gray-400 ml-2" />
          </div>
        </div>
      </div>

      {/* Password list */}
      <div className="overflow-hidden border border-gray-200 dark:border-gray-700 rounded-3xl bg-gray-50 dark:bg-gray-800">
        {savedPasswords.map((password, index) => (
          <div key={password.id}>
            <div
              onClick={() => toggleExpand(password.id)}
              className={`flex items-center justify-between p-4 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer ${
                !expandedItems.includes(password.id) && index !== savedPasswords.length - 1
                  ? 'border-b border-gray-100 dark:border-gray-700'
                  : ''
              }`}
            >
              <div className="flex items-center">
                <div className="w-8 h-8 rounded flex items-center justify-center mr-3 overflow-hidden">
                  <img
                    src={password.icon}
                    alt={`${password.name} logo`}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-gray-900 dark:text-white">{password.name}</span>
              </div>
              <ChevronRight
                size={20}
                className={`text-gray-400 transition-transform duration-200 ${
                  expandedItems.includes(password.id) ? 'transform rotate-90' : ''
                }`}
              />
            </div>

            {/* Expanded details section */}
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                expandedItems.includes(password.id) ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="p-4 bg-gray-50 dark:bg-gray-700 border-b border-gray-100 dark:border-gray-600">
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500 dark:text-gray-400">Username</div>
                    <div className="flex items-center">
                      <span className="mr-2 text-gray-900 dark:text-white">
                        {password.username}
                      </span>
                      <button
                        onClick={() => copyToClipboard(password.username)}
                        className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500 dark:text-gray-400">Password</div>
                    <div className="flex items-center">
                      <span className="mr-2 text-gray-900 dark:text-white">
                        {visiblePasswords.includes(password.id)
                          ? password.actualPassword
                          : password.password}
                      </span>
                      <button
                        onClick={() => togglePasswordVisibility(password.id)}
                        className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100 mr-2"
                      >
                        {visiblePasswords.includes(password.id) ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                      <button
                        onClick={() => copyToClipboard(password.actualPassword)}
                        className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500 dark:text-gray-400">Website</div>
                    <div className="flex items-center">
                      <a
                        href={password.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline mr-2 dark:text-blue-400"
                      >
                        {password.url}
                      </a>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500 dark:text-gray-400">Last Updated</div>
                    <div className="text-gray-900 dark:text-white">{password.lastUpdated}</div>
                  </div>

                  <div className="mt-2 flex justify-end">
                    <button className="text-red-500 hover:text-red-700 flex items-center">
                      <Trash size={16} className="mr-1" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SavedPasswords;
