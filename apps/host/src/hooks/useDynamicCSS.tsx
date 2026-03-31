// hooks/useDynamicCSS.ts
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

type AppConfig = {
  pathMatcher: (path: string) => boolean;
  appName: string;
  cssHrefMatcher: RegExp;
  getCssBaseUrl: () => string;
};

// Environment configuration
const DOMAIN_NAME = import.meta.env.VITE_ROFODIO || '';

const PORTS: Record<string, number> = {
  email: 5002,
  communication: 5003,
  teamapp: 5004,
  crm: 5005,
  messenger: 5006,
  solaris: 5007,
  calendar: 5008,
  projects: 5009,
  vault: 5010
};

const APPS: AppConfig[] = [
  {
    pathMatcher: (path) => path === '/email' || path.startsWith('/email/'),
    appName: 'email',
    cssHrefMatcher: /(?:\/_\/email\/assets\/|localhost:5002\/assets\/)style-(.+)\.css/,
    getCssBaseUrl: () => DOMAIN_NAME
      ? `${DOMAIN_NAME}/_/email/assets/style-`
      : `http://localhost:${PORTS.email}/assets/style-`
  },
  {
    pathMatcher: (path) => path === '/communication' || path.startsWith('/communication/'),
    appName: 'communication',
    cssHrefMatcher: /(?:\/_\/communication\/assets\/|localhost:5003\/assets\/)style-(.+)\.css/,
    getCssBaseUrl: () => DOMAIN_NAME
      ? `${DOMAIN_NAME}/_/communication/assets/style-`
      : `http://localhost:${PORTS.communication}/assets/style-`
  },
  {
    pathMatcher: (path) => path === '/teamApp' || path.startsWith('/teamApp/'),
    appName: 'teamapp',
    cssHrefMatcher: /(?:\/_\/teamapp\/assets\/|localhost:5004\/assets\/)style-(.+)\.css/,
    getCssBaseUrl: () => DOMAIN_NAME
      ? `${DOMAIN_NAME}/_/teamapp/assets/style-`
      : `http://localhost:${PORTS.teamapp}/assets/style-`
  },
  {
    pathMatcher: (path) => path === '/messenger' || path.startsWith('/messenger/'),
    appName: 'messenger',
    cssHrefMatcher: /(?:\/_\/messenger\/assets\/|localhost:5006\/assets\/)style-(.+)\.css/,
    getCssBaseUrl: () => DOMAIN_NAME
      ? `${DOMAIN_NAME}/_/messenger/assets/style-`
      : `http://localhost:${PORTS.messenger}/assets/style-`
  },
  {
    pathMatcher: (path) => path === '/solaris' || path.startsWith('/solaris/'),
    appName: 'solaris',
    cssHrefMatcher: /(?:\/_\/solaris\/assets\/|localhost:5007\/assets\/)style-(.+)\.css/,
    getCssBaseUrl: () => DOMAIN_NAME
      ? `${DOMAIN_NAME}/_/solaris/assets/style-`
      : `http://localhost:${PORTS.solaris}/assets/style-`
  },
  {
    pathMatcher: (path) => path === '/calendar' || path.startsWith('/calendar/'),
    appName: 'calendar',
    cssHrefMatcher: /(?:\/_\/calendar\/assets\/|localhost:5008\/assets\/)style-(.+)\.css/,
    getCssBaseUrl: () => DOMAIN_NAME
      ? `${DOMAIN_NAME}/_/calendar/assets/style-`
      : `http://localhost:${PORTS.calendar}/assets/style-`
  },
  {
    pathMatcher: (path) => path === '/productivity/crm' || path.startsWith('/productivity/crm/'),
    appName: 'crm',
    cssHrefMatcher: /(?:\/_\/crm\/assets\/|localhost:5005\/assets\/)style-(.+)\.css/,
    getCssBaseUrl: () => DOMAIN_NAME
      ? `${DOMAIN_NAME}/_/crm/assets/style-`
      : `http://localhost:${PORTS.crm}/assets/style-`
  },
  {
    pathMatcher: (path) => path === '/productivity/projects' || path.startsWith('/productivity/projects/'),
    appName: 'projects',
    cssHrefMatcher: /(?:\/_\/projects\/assets\/|localhost:5009\/assets\/)style-(.+)\.css/,
    getCssBaseUrl: () => DOMAIN_NAME
      ? `${DOMAIN_NAME}/_/projects/assets/style-`
      : `http://localhost:${PORTS.projects}/assets/style-`
  },
  {
    pathMatcher: (path) => path === '/vault' || path.startsWith('/vault/'),
    appName: 'vault',
    cssHrefMatcher: /(?:\/_\/vault\/assets\/|localhost:5010\/assets\/)style-(.+)\.css/,
    getCssBaseUrl: () => DOMAIN_NAME
      ? `${DOMAIN_NAME}/_/vault/assets/style-`
      : `http://localhost:${PORTS.vault}/assets/style-`
  }
];

// Helper function to check if a CSS link is from the host app
const isHostCSS = (href: string): boolean => {
  // Production host CSS pattern
  if (DOMAIN_NAME && href.includes(`${DOMAIN_NAME}/assets/style-`)) {
    return true;
  }
  // Local host CSS pattern
  if (href.includes('localhost:9000/assets/style-')) {
    return true;
  }
  return false;
};

export function useDynamicCSS(): void {
  const { pathname } = useLocation();
  const [stylesheetUpdated, setStylesheetUpdated] = useState<number>(0);

  // Clear all CSS entries from localStorage on initial render
  useEffect(() => {
    // This will run only once when the component mounts
    APPS.forEach(app => {
      const storageKey = `${app.appName}_css`;
      localStorage.removeItem(storageKey);
      // console.log(`Cleared CSS cache for ${app.appName}`);
    });
  }, []);

  // Set up a mutation observer to watch for stylesheet changes
  useEffect(() => {
    // This will run only once when the component mounts
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node instanceof HTMLLinkElement &&
              node.rel === 'stylesheet' &&
              !node.hasAttribute('crossorigin')) {

              // Check if this stylesheet matches any of our apps
              APPS.forEach(app => {
                if (app.cssHrefMatcher.test(node.href)) {
                  const match = node.href.match(app.cssHrefMatcher);
                  const dynamicPart = match?.[1] ?? null;

                  if (dynamicPart) {
                    const storageKey = `${app.appName}_css`;
                    localStorage.setItem(storageKey, dynamicPart);
                    // console.log(`Cached CSS for ${app.appName}: ${dynamicPart}`);

                    // Trigger a re-render to update the CSS links
                    setStylesheetUpdated(prev => prev + 1);
                  }
                }
              });
            }
          });
        }
      });
    });

    // Start observing the document head for stylesheet changes
    observer.observe(document.head, { childList: true, subtree: true });

    // Cleanup function to disconnect the observer when the component unmounts
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const currentApp = APPS.find(app => app.pathMatcher(pathname));
    if (!currentApp) return;

    const cssBaseUrl = currentApp.getCssBaseUrl();

    // Find existing CSS link
    const links = Array.from(document.head.querySelectorAll('link[rel="stylesheet"]:not([crossorigin])'));
    console.log(`Found ${links.length} stylesheet links in document head.`);
    const appLink = links.find((link): link is HTMLLinkElement => {
      return link instanceof HTMLLinkElement &&
        currentApp.cssHrefMatcher.test(link.href);
    });

    console.log(`App link found: ${appLink ? appLink.href : 'none'}`);
    // Try to get the dynamic part from localStorage first
    const storageKey = `${currentApp.appName}_css`;
    let dynamicPart = localStorage.getItem(storageKey);

    // If not in localStorage, try to extract from existing link
    if (!dynamicPart && appLink?.href) {
      const match = appLink.href.match(currentApp.cssHrefMatcher);
      dynamicPart = match?.[1] ?? null;
      if (dynamicPart) {
        localStorage.setItem(storageKey, dynamicPart);
        console.log(`Cached CSS for ${currentApp.appName}: ${dynamicPart}`);
      }
    }

    // If still no dynamic part, use a default value or wait for it to be detected
    if (!dynamicPart) {
      console.warn(`No CSS version found for ${currentApp.appName}, waiting for detection...`);
      // Set up a retry mechanism
      const retryTimeout = setTimeout(() => {
        // Check if the dynamic part has been detected by the mutation observer
        const newDynamicPart = localStorage.getItem(storageKey);
        if (newDynamicPart) {
          console.log(`CSS version detected for ${currentApp.appName}: ${newDynamicPart}`);
          // Trigger a re-render by forcing a pathname change
          window.history.replaceState({}, '', window.location.pathname);
        }
      }, 500); // Wait 500ms before retrying

      // Clean up the timeout if the component unmounts
      return () => {
        clearTimeout(retryTimeout);
      };
    }

    // Only proceed if we have a dynamic part
    if (!dynamicPart) {
      return;
    }

    const newHref = `${cssBaseUrl}${dynamicPart}.css`;

    // Clean up all stylesheets except the one we need and the host CSS
    document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]:not([crossorigin])').forEach(link => {
      // Remove all stylesheets except the one we need and the host CSS
      if (link.href !== newHref && !isHostCSS(link.href)) {
        console.log(`Removing CSS: ${link.href}`);
        link.remove();
      } else {
        console.log(`Keeping current CSS: ${link.href}`);
      }
    });

    // Add new link if needed
    if (!links.some(link => (link as HTMLLinkElement).href === newHref)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = newHref;
      link.dataset.dynamicCss = 'true';
      link.setAttribute('data-dynamic-css', 'true');
      link.type = 'text/css';
      console.log(`Loading CSS for ${currentApp.appName}: ${newHref}`);

      link.onerror = (): void => {
        console.error(`CSS load failed for ${currentApp.appName}`);
        // localStorage.removeItem(storageKey);
        link.remove();
      };

      document.head.appendChild(link);
    }
  }, [pathname, stylesheetUpdated]);
}
