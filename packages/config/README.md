# Tailwind Config

Shared Tailwind CSS configuration for all apps in the Rofodio monorepo.

## Usage

In your app's `tailwind.config.js` file, import and extend the shared configuration:

```js
const sharedConfig = require('@rofodio/tailwind-config');

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Extend the shared config
  ...sharedConfig,
  // Override or extend specific properties as needed
  content: {
    files: [
      ...sharedConfig.content.files,
      // Add app-specific content paths
      "./app-specific-path/**/*.{js,ts,jsx,tsx}",
      // Add paths to other apps if needed (for federated apps)
      "../other-app/src/**/*.{js,ts,jsx,tsx}",
    ],
    extract: sharedConfig.content.extract,
  },
};
```

## Features

The shared configuration includes:

- Common color palette (gray, violet, sky, green, red, yellow, primary)
- Font family and size settings
- Screen breakpoints
- Common plugins (forms, heroui, fluid)
- Default content paths for scanning Tailwind classes
- Dark mode support

## Customization

You can customize any aspect of the shared configuration in your app's `tailwind.config.js` file by overriding the specific properties you want to change.

For example, to add additional plugins:

```js
const sharedConfig = require('@rofodio/tailwind-config');
const typography = require('@tailwindcss/typography');

/** @type {import('tailwindcss').Config} */
module.exports = {
  ...sharedConfig,
  plugins: [
    ...sharedConfig.plugins,
    typography(),
  ],
};
