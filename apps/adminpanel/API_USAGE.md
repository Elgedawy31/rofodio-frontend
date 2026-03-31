# API Configuration Usage Guide

This project uses a centralized API configuration with automatic token management through interceptors.

## 🔧 Setup

The API configuration is located in `src/shared/lib/api.ts` and includes:

- **Base URL**: `/api` (configurable)
- **Credentials**: Automatically includes cookies
- **Authorization**: Automatically adds Bearer token from cookies
- **Interceptors**: Request interceptor for token management

## 📝 Usage Examples

### 1. Import the API instance

```typescript
import api from '@/shared/lib/api';
// or
import { api } from '@/shared/lib';
```

### 2. Basic API calls

```typescript
// GET request
const users = await api.get<User[]>('/users');

// POST request
const newUser = await api.post<User>('/users', userData);

// PUT request
const updatedUser = await api.put<User>(`/users/${id}`, userData);

// DELETE request
await api.delete(`/users/${id}`);
```

### 3. Using in services (recommended pattern)

```typescript
// src/features/users/services/usersApi.ts
import api from '@/shared/lib/api';
import type { User } from '@/shared/types';

export const usersApi = {
  getUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/users');
    return response.data;
  },

  createUser: async (userData: Omit<User, 'id'>): Promise<User> => {
    const response = await api.post<User>('/users', userData);
    return response.data;
  },
};
```

### 4. Authentication flow

```typescript
// Login (token will be set in cookie by backend)
await api.post('/auth/login', { email, password });

// All subsequent requests will automatically include the token
const profile = await api.get('/auth/profile');

// Logout (clear token)
await api.post('/auth/logout');
```

### 5. File uploads

```typescript
const formData = new FormData();
formData.append('file', file);

const response = await api.post('/upload', formData, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});
```

### 6. Generic API service creator

```typescript
import { createApiService } from '@/shared/utils/api-examples';

// Create a service for any resource
const postsApi = createApiService<Post>('/posts');

// Use it
const posts = await postsApi.getAll();
const post = await postsApi.getById(1);
const newPost = await postsApi.create(postData);
```

## 🔐 Token Management

The API automatically handles token management:

1. **Request Interceptor**: Checks for `token` cookie and adds it to Authorization header
2. **Automatic Headers**: All requests include `Authorization: Bearer <token>` if token exists
3. **Cookie-based**: Uses `js-cookie` for token storage

## 🛠️ Configuration

To modify the API configuration, edit `src/shared/lib/api.ts`:

```typescript
const api = axios.create({
  baseURL: process.env.VITE_API_URL || '/api', // Use environment variable
  withCredentials: true,
  timeout: 10000, // Add timeout
});
```

## 📁 File Structure

```
src/
├── shared/lib/
│   ├── api.ts              # Main API configuration
│   └── index.ts            # Exports
├── shared/utils/
│   └── api-examples.ts     # Usage examples and utilities
└── features/*/services/
    └── *-api.ts           # Feature-specific API services
```

## 🔄 Error Handling

Add response interceptors for global error handling:

```typescript
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

## 🚀 Best Practices

1. **Use TypeScript**: Always type your API responses
2. **Service Layer**: Create service files for each feature
3. **Error Handling**: Implement proper error handling in your components
4. **Loading States**: Use TanStack Query for caching and loading states
5. **Environment Variables**: Use different base URLs for different environments

## 🔗 Integration with TanStack Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';
import { usersApi } from './services/usersApi';

// Query
const { data: users, isLoading } = useQuery({
  queryKey: ['users'],
  queryFn: usersApi.getUsers,
});

// Mutation
const createUserMutation = useMutation({
  mutationFn: usersApi.createUser,
  onSuccess: () => {
    // Invalidate and refetch users
    queryClient.invalidateQueries({ queryKey: ['users'] });
  },
});
```
