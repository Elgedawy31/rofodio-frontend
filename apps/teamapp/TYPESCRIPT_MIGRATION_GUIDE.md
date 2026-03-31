# TypeScript Migration Guide

This guide provides instructions for gradually migrating your JavaScript project to TypeScript.

## Setup (Already Completed)

- TypeScript and related dependencies have been installed
- TypeScript configuration files (`tsconfig.json` and `tsconfig.node.json`) have been created
- ESLint has been configured to work with TypeScript
- Vite has been configured to support TypeScript

## Migration Strategy

### 1. Gradual File-by-File Conversion

Convert files from JavaScript to TypeScript one at a time. Start with:

- Utility functions
- Smaller components
- Files with fewer dependencies

### 2. File Conversion Process

1. **Rename the file extension**:
   - `.js` → `.ts`
   - `.jsx` → `.tsx` (for React components)

2. **Add type annotations**:
   - Start with function parameters and return types
   - Define interfaces for component props
   - Add type annotations to state variables

3. **Fix type errors**:
   - Address TypeScript errors one by one

### 3. Example: Converting a JavaScript Function

**Before (JavaScript):**
```javascript
// utils/formatDate.js
export function formatDate(date) {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}
```

**After (TypeScript):**
```typescript
// utils/formatDate.ts
export function formatDate(date: Date): string {
  const day: number = date.getDate();
  const month: number = date.getMonth() + 1;
  const year: number = date.getFullYear();
  return `${day}/${month}/${year}`;
}
```

### 4. Example: Converting a React Component

**Before (JavaScript):**
```jsx
// components/Button.jsx
import React from 'react';

const Button = ({ text, onClick, disabled }) => {
  return (
    <button 
      className="btn" 
      onClick={onClick} 
      disabled={disabled}
    >
      {text}
    </button>
  );
};

export default Button;
```

**After (TypeScript):**
```tsx
// components/Button.tsx
import React from 'react';

interface ButtonProps {
  text: string;
  onClick: () => void;
  disabled?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  text, 
  onClick, 
  disabled = false 
}) => {
  return (
    <button 
      className="btn" 
      onClick={onClick} 
      disabled={disabled}
    >
      {text}
    </button>
  );
};

export default Button;
```

## Common TypeScript Patterns

### 1. Defining Interfaces

```typescript
// Define an interface for an object structure
interface User {
  id: number;
  name: string;
  email: string;
  role?: 'admin' | 'user' | 'guest'; // Optional property with specific values
  lastLogin?: Date; // Optional property
}
```

### 2. Type Aliases

```typescript
// Define a type alias
type UserRole = 'admin' | 'user' | 'guest';

// Use the type alias
interface User {
  id: number;
  name: string;
}
```

### 3. Function Types

```typescript
// Define a function type
type ClickHandler = (event: React.MouseEvent<HTMLButtonElement>) => void;

// Use the function type
interface ButtonProps {
  onClick: ClickHandler;
}
```

### 4. React Component Props

```typescript
// Define props interface
interface CardProps {
  title: string;
  description: string;
  image?: string; // Optional prop
  onClick?: () => void; // Optional function prop
}

// Use the props interface
const Card: React.FC<CardProps> = ({ title, description, image, onClick }) => {
  // Component implementation
};
```

### 5. React Hooks with TypeScript

```typescript
// useState with type annotation
const [count, setCount] = useState<number>(0);
const [user, setUser] = useState<User | null>(null);

// useRef with type annotation
const inputRef = useRef<HTMLInputElement>(null);

// useEffect with proper types
useEffect(() => {
  // Effect code
}, [dependency]);
```

### 6. Event Handlers

```typescript
// Button click event
const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  // Handler code
};

// Input change event
const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  const value = event.target.value;
  // Handler code
};

// Form submit event
const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  // Handler code
};
```

## Useful TypeScript Utilities

### 1. Partial Type

Makes all properties of a type optional:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

// All properties are optional
function updateUser(id: number, userData: Partial<User>) {
  // Update code
}
```

### 2. Pick Type

Creates a new type by picking specific properties from an existing type:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  password: string;
}

// Only includes id, name, and email
type UserProfile = Pick<User, 'id' | 'name' | 'email'>;
```

### 3. Omit Type

Creates a new type by omitting specific properties from an existing type:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  password: string;
}

// Excludes password
type SafeUser = Omit<User, 'password'>;
```

### 4. Record Type

Creates an object type with specified keys and values:

```typescript
// Object with string keys and number values
const scores: Record<string, number> = {
  math: 95,
  science: 90,
  history: 85
};
```

## Helpful Commands

- **Type checking**: `npm run typecheck`
- **Linting**: `npm run lint`
- **Building**: `npm run build`

## Example Files

Check out these example TypeScript files in the project:

- `src/utils/example.ts` - Example utility functions in TypeScript
- `src/components/ExampleComponent.tsx` - Example React component in TypeScript

## Resources

- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)
