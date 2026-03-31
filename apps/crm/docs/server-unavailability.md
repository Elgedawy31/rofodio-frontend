# Server Unavailability Handling

This document explains how the application handles server unavailability and offline scenarios.

## Overview

The application includes a robust system for handling server unavailability, ensuring that users can continue to use the application even when the server is temporarily unavailable. Key features include:

- Real-time server status monitoring
- Visual indicators when the server is unavailable
- Dedicated server unavailable page after multiple retry attempts
- Offline request queueing
- Automatic retry with exponential backoff
- Safe form submission that works offline

## Components

### 1. Server Status Monitoring

The application continuously monitors the server's availability through:

- Health check endpoint (`/api/v1/health`)
- Network status detection (online/offline events)
- Axios interceptors for detecting network errors

### 2. User Interface Components

#### ServerStatusIndicator

A notification banner that appears when the server is unavailable, providing:

- Clear visual indication of server status
- Option to manually retry the connection
- Ability to dismiss the notification

#### OfflineQueueStatus

A component that shows the status of queued requests:

- Number of pending requests
- Option to clear the queue
- Contextual information based on server status

#### ServerUnavailablePage

A dedicated page that is shown after 3 failed connection attempts:

- Modern, user-friendly design
- Clear explanation of the issue
- Options to retry or navigate home
- Information about queued requests

### 3. Data Handling

#### Offline Request Queue

The application queues requests when the server is unavailable:

- Requests are stored in memory and persisted to localStorage
- Automatic retry when the connection is restored
- Configurable retry strategy with exponential backoff

## How to Use

### Server Status Context

Use the `useServerStatusContext` hook to access server status information:

```tsx
import { useServerStatusContext } from "@/contexts/ServerStatusContext";

function MyComponent() {
  const { status, isAvailable, isChecking } = useServerStatusContext();

  return (
    <div>
      {!isAvailable && <p>Server is currently unavailable. Some features may be limited.</p>}
      {/* Rest of your component */}
    </div>
  );
}
```

### Safe Form Submission

Use the `useSafeSubmit` or `useFormSubmit` hooks to handle form submissions that work even when offline:

```tsx
import { useFormSubmit } from "@/hooks/useSafeSubmit";

function ContactForm() {
  const { submitForm, isLoading, error, isQueued, isServerAvailable } = useFormSubmit("/api/v1/contacts", "post", {
    onSuccess: (data) => {
      // Handle successful submission
      // console.log("Contact created:", data);
    },
    onOfflineSubmit: (data) => {
      // Handle offline submission
      // console.log("Contact will be created when online:", data);
    },
    onError: (error) => {
      // Handle error
      // console.error("Error creating contact:", error);
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    try {
      await submitForm(data);
      // Form submitted successfully or queued for later
    } catch (error) {
      // Handle error (not server unavailability, which is handled internally)
     
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Submitting..." : "Submit"}
      </button>

      {isQueued && (
        <p className="text-amber-600">Your submission has been queued and will be sent when you're back online.</p>
      )}
    </form>
  );
}
```

### Direct API Usage

For more direct control, you can use the utility functions:

```tsx
import { safeSubmit } from "@/utils/offlineQueue";

// In an event handler or effect
const handleAction = async () => {
  try {
    const result = await safeSubmit("/api/v1/some-endpoint", "post", {
      key: "value",
    });

    // Check if the request was queued
    if (result._queued) {
      // console.log("Request queued for later");
    } else {
      // console.log("Request completed successfully");
    }
  } catch (error) {
    console.error("Error:", error);
    
  }
};
```

## Backend Health Endpoint

The backend provides a health endpoint at `/api/v1/health` that returns:

- Server status (ok, degraded, error)
- Database connection status
- System information (for non-silent requests)

This endpoint is used by the frontend to determine server availability.

## Implementation Details

### Error Detection

Server unavailability is detected through:

- Network errors (ECONNABORTED, ERR_NETWORK)
- Server errors (5xx status codes)
- Browser online/offline events

### Retry Strategy

The application uses an exponential backoff strategy for retries:

- Maximum of 3 retry attempts before redirecting to the server unavailable page
- Initial delay: 1000ms
- Backoff factor: 2 (doubles each retry)
- Maximum delay: 30 seconds
- Random jitter: 0.8-1.2x multiplier to prevent thundering herd

### Data Persistence

Queued requests are persisted to localStorage to survive page refreshes and browser restarts.

## Best Practices

1. Always use the safe submission hooks for forms that modify data
2. Check server availability before performing critical operations
3. Provide appropriate feedback to users about the connection status
4. Consider implementing optimistic UI updates for a better user experience

## Troubleshooting

If you encounter issues with the offline functionality:

1. Check browser console for errors
2. Verify localStorage access (private browsing may restrict it)
3. Ensure the health endpoint is properly configured
4. Check network request headers for proper configuration
