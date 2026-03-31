# Vault Client

A modern React application built with TypeScript, Vite, TailwindCSS, and TanStack Query for efficient state management.

## Table of Contents

- [Technologies](#technologies)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Authentication](#authentication)
- [API Integration](#api-integration)
- [Hooks](#hooks)
- [Toast Notifications](#toast-notifications)
- [Theme Support](#theme-support)

## Technologies

This project uses the following technologies:

- **React 19**: Latest version of React with improved performance
- **TypeScript**: For type safety and better developer experience
- **Vite**: Fast, modern build tool for frontend development
- **TailwindCSS**: Utility-first CSS framework for rapid UI development
- **TanStack Query**: For efficient server state management (formerly React Query)
- **Axios**: Promise-based HTTP client for API requests
- **React Router DOM**: For application routing
- **React Hook Form**: For form handling with validation
- **Zod**: TypeScript-first schema validation
- **js-cookie**: For cookie handling
- **react-hot-toast**: For toast notifications
- **react-transition-group**: For smooth UI transitions
- **Framer Motion**: For advanced animations
- **Lucide React**: For modern, customizable icons

## Project Structure

```
src/
├── api/            # API service functions
├── assets/         # Static assets like images
├── components/     # Reusable UI components
├── context/        # React context providers
├── hooks/          # Custom React hooks
├── layout/         # Layout components
├── lib/            # Library configurations
├── pages/          # Page components
├── partials/       # Partial components for pages
└── utils/          # Utility functions
```

### Key Directories

- **api/**: Contains API service functions that use axios for HTTP requests
- **components/**: Reusable UI components like Button, Toast, UserMenu, etc.
- **context/**: Context providers like ThemeContext for global state management
- **hooks/**: Custom hooks for data fetching, authentication, etc.
- **layout/**: Layout components like Layout, NavBar, Sidebar, and ProtectedRoute
- **lib/**: Library configurations like axios setup with interceptors
- **pages/**: Page components that represent different routes in the application
- **utils/**: Utility functions for common operations

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/DeV-Global-LLC/vault-client.git
   cd vault-client
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   pnpm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

4. Build for production:
   ```bash
   npm run build
   # or
   pnpm build
   ```

## Authentication

Authentication is handled using JWT tokens stored in cookies. The axios interceptor automatically attaches the token to each request:

```typescript
// src/lib/axios.ts
import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

api.interceptors.request.use(config => {
  const token = Cookies.get('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

## API Integration

API requests are organized in the `api` directory. Always use these service functions instead of direct axios calls:

```typescript
// src/api/user.ts
import api from '../lib/axios';

export const getMe = () => api.get('/me');
export const login = (data: { email: string; password: string }) => api.post('/login', data);
export const logout = () => api.post('/logout');
// ...more API functions
```

## Hooks

The application uses TanStack Query hooks for data fetching and mutations. These hooks are organized in the `hooks` directory:

### Example: Using Authentication Hooks

```typescript
// Example of using the useAuth hook
import { useAuth } from '@hooks/useUser';

function ProfileComponent() {
  const { data: user, isLoading } = useAuth();
  
  if (isLoading) {
    return <div>Loading...</div>;
  }
  
  return (
    <div>
      <h1>Welcome, {user?.name?.first}!</h1>
      {/* Rest of the component */}
    </div>
  );
}

// Example of using the login mutation
import { useLogin } from '@hooks/useUser';

function LoginForm() {
  const loginMutation = useLogin();
  
  const handleSubmit = async (data) => {
    try {
      await loginMutation.mutateAsync(data);
      // Handle successful login
    } catch (error) {
      // Handle error
    }
  };
  
  // Form JSX
}
```

## Toast Notifications

The application uses react-hot-toast for notifications. A custom `showToast` utility is available:

```typescript
// Example of using toast notifications
import showToast from '@components/showToast';

// Success toast
showToast('Operation successful!', 'success');

// Error toast
showToast('An error occurred', 'error');

// Info toast
showToast('Please note this information', 'info');
```

## Theme Support

The application supports light and dark themes using TailwindCSS and a custom ThemeContext:

```typescript
// Example of using the theme context
import { useThemeProvider } from '@/context/ThemeContext';

function ThemeAwareComponent() {
  const { currentTheme, changeCurrentTheme } = useThemeProvider();
  
  return (
    <div>
      <p>Current theme: {currentTheme}</p>
      <button onClick={() => changeCurrentTheme(currentTheme === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </button>
    </div>
  );
}
```

## Protected Routes

The application uses a ProtectedRoute component to secure routes that require authentication:

```typescript
// Example of using protected routes in App.tsx
import ProtectedRoute from '@layout/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/signin" element={<Signin />} />
      <Route path="/teamApp/*" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      } />
    </Routes>
  );
}
