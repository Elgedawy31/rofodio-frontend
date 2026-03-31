import axios from 'axios';
import Cookies from 'js-cookie';

const apiUrl = `${import.meta.env.VITE_API_BASE_URL}`;
export const authApi = {
  login: async (email: string, password: string) => {
    const response = await axios.post(`${apiUrl}/panel/auth/login`, {
      email,
      password,
    });
    Cookies.set('token', response.data.token, {
      expires: new Date('2035-01-19'),
      // secure: true,
      // sameSite: "strict",
    });
    localStorage.setItem('user', JSON.stringify(response?.data?.user));
    return response.data;
  },
  logout: async () => {
    // there is no logout endpoint for the adminpanel
    // await axios.post(`${apiUrl}/auth/logout`, null, {
    //   headers: {
    //     Authorization: `Bearer ${Cookies.get('token')}`,
    //   },
    // });
    // Clear cookies and localStorage on logout
    Cookies.remove('token');
    localStorage.removeItem('user');
  },
  currentUser: async () => {
    const token = Cookies.get('token');
    if (!token) {
      window.location.href = '/signin';
      return null;
    }

    // Fetch current user profile from the server
    const response = await axios.get(`${apiUrl}/panel/moderators/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // Update localStorage with the latest user data from server
    // This ensures the user data in localStorage is always in sync with the server
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  },
};
