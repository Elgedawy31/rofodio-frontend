# useDynamicCSS Hook

## Overview

The `useDynamicCSS` hook is a React hook that manages dynamic CSS stylesheets for a micro-frontend architecture. It ensures that the correct CSS is loaded for each app while efficiently managing stylesheet resources.

## Key Features

- **Dynamic CSS Detection**: Automatically detects and extracts CSS file hashes from stylesheets
- **Stylesheet Caching**: Saves CSS file hashes to localStorage for quick access
- **Efficient Cleanup**: Removes unnecessary stylesheets to prevent CSS conflicts
- **Mutation Observation**: Monitors the DOM for new stylesheet additions
- **Path-based Routing**: Loads the appropriate CSS based on the current route

## Implementation Details

### Configuration

The hook is configured with an array of app configurations, each containing:

- `pathMatcher`: A function that determines if a path belongs to the app
- `appName`: The name of the app
- `cssHrefMatcher`: A RegExp that matches the app's CSS URL pattern
- `getCssBaseUrl`: A function that returns the base URL for the app's CSS

### Functionality

1. **Initial Cleanup**:

   - On initial render, all CSS entries are cleared from localStorage
   - This ensures fresh CSS versions are used on page refresh

2. **Mutation Observer**:

   - Watches for new stylesheet additions to the document head
   - When a new stylesheet is detected, it extracts the dynamic part (hash)
   - Saves the hash to localStorage for future use
   - Triggers a re-render to update the CSS links

3. **Path Change Handling**:

   - When the path changes, the hook determines which app is active
   - Attempts to get the CSS hash from localStorage
   - If not found, tries to extract it from existing links
   - If still not found, sets up a retry mechanism

4. **Stylesheet Management**:
   - Removes all stylesheets except the one needed for the current app and the host CSS
   - Preserves the host application's CSS to maintain consistent styling
   - Adds the required stylesheet if it doesn't exist
   - Ensures no unwanted stylesheets remain in the document head

## Usage

```tsx
// In your main App component
import { useDynamicCSS } from './hooks/useDynamicCss';

function App() {
  // Initialize the hook
  useDynamicCSS();

  return (
    // Your app components
  );
}
```

## Host CSS Preservation

The hook includes a special feature to preserve the host application's CSS during cleanup operations:

- **Production Environment**: Preserves CSS files from the domain specified in `VITE_ROFODIO` with the pattern `/assets/style-*.css`
- **Development Environment**: Preserves CSS files from `localhost:9000/assets/style-*.css`
- **Purpose**: Ensures the host application's styling remains consistent while switching between microfrontend apps
- **Implementation**: Uses the `isHostCSS()` helper function to identify and exclude host CSS from removal

### Host CSS Detection Patterns

```typescript
// Production pattern (using DOMAIN_NAME from VITE_ROFODIO)
${DOMAIN_NAME}/assets/style-*.css

// Development pattern
localhost:9000/assets/style-*.css
```

## Technical Considerations

- **Cross-Origin Stylesheets**: The hook ignores stylesheets with the `crossorigin` attribute
- **Error Handling**: Includes error handling for CSS load failures
- **Cleanup**: Properly cleans up observers and timeouts when components unmount
- **Performance**: Uses efficient DOM operations and state management to minimize performance impact

## Dependencies

- React
- React Router (for path-based routing)
- Browser localStorage API
- MutationObserver API

## Environment Variables

The hook uses the following environment variables:

- `VITE_ROFODIO`: The base domain URL for CSS assets in production mode.
  - Example: `VITE_ROFODIO='https://your-domain.com'`
  - When set, CSS files will be loaded from this domain
  - When not set, CSS files will be loaded from localhost with the appropriate port

## Troubleshooting

If you encounter issues with CSS not loading correctly:

1. Check browser console for error messages
2. Verify that the CSS file paths match the expected patterns
3. Ensure localStorage is available and not full
4. Confirm that the path matchers are correctly configured for your routes
