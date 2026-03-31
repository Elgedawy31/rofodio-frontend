import showToast from "@rofodio/utils/show-toast";
import React, { useEffect, useRef, useCallback } from "react";

// Create a singleton pattern for the Jitsi API
// This ensures we only have one instance of the API across the application
const JitsiSingleton = {
  api: null,
  scriptLoaded: false,
  scriptLoading: false,
  scriptLoadPromise: null,
  instanceCount: 0,

  // Load the Jitsi script once
  loadScript(domain: string) {
    if (this.scriptLoaded) {
      return Promise.resolve();
    }

    if (this.scriptLoadPromise) {
      return this.scriptLoadPromise;
    }

    this.scriptLoading = true;
    // @ts-expect-error for now
    this.scriptLoadPromise = new Promise((resolve, reject) => {
      try {
        // Check if script already exists
        if (
          document.querySelector(
            `script[src="https://${domain}/external_api.js"]`
          )
        ) {
          // @ts-expect-error for now
          if (window.JitsiMeetExternalAPI) {
            this.scriptLoaded = true;
            // @ts-expect-error for now
            resolve();
            return;
          }
        }

        const script = document.createElement("script");
        script.src = `https://${domain}/external_api.js`;
        script.async = true;
        script.onload = () => {
          console.log("Jitsi Meet API script loaded");
          this.scriptLoaded = true;
          this.scriptLoading = false;
          // @ts-expect-error for now
          resolve();
        };
        script.onerror = (error) => {
          showToast("Error loading Jitsi script", "error");
          this.scriptLoading = false;
          reject(error);
        };
        document.head.appendChild(script);
      } catch (error) {
        this.scriptLoading = false;
        reject(error);
      }
    });

    return this.scriptLoadPromise;
  },

  // Initialize the API with the given options
  initializeAPI(options: any, domain: string) {
    // If we already have an API instance, dispose it first
    if (this.api) {
      console.log("Disposing existing Jitsi API instance");
      // @ts-expect-error for now
      this.api.dispose();
      this.api = null;
    }

    console.log("Creating new Jitsi API instance");
    // @ts-expect-error for now
    this.api = new window.JitsiMeetExternalAPI(domain, options);
    this.instanceCount++;
    return this.api;
  },

  // Dispose the API
  disposeAPI() {
    this.instanceCount--;

    // Only dispose if this is the last instance
    if (this.instanceCount <= 0) {
      if (this.api) {
        console.log("Disposing Jitsi API instance");
        // @ts-expect-error for now
        this.api.dispose();
        this.api = null;
      }
      this.instanceCount = 0;
    }
  },

  // Reset everything (for testing)
  reset() {
    if (this.api) {
      // @ts-expect-error for now
      this.api.dispose();
    }
    this.api = null;
    this.instanceCount = 0;
  },
};

// Set max listeners to avoid warnings
if (
  typeof window !== "undefined" &&
  window.process &&
  window.process.setMaxListeners
) {
  window.process.setMaxListeners(20);
}

const JitsiMeet = ({
  domain = "meet.devglobal.io", // Default Jitsi domain
  roomName = "TestMeeting",
  userDisplayName = "User",
  userEmail = "",
  onApiReady = () => {},
  onMeetingEnd = () => {},
}) => {
  const jitsiContainerRef: React.RefObject<any> = useRef(null);
  const eventListenersRef: React.RefObject<any> = useRef([]);
  const componentMountedRef: React.RefObject<any> = useRef(true);
  const instanceIdRef: React.RefObject<any> = useRef(
    `jitsi-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  );

  // Function to add event listeners with tracking for cleanup
  const addJitsiEventListener = useCallback(
    (api: any, event: any, listener: any) => {
      if (!api) return;

      api.addEventListener(event, listener);
      eventListenersRef.current.push({ event, listener });
    },
    []
  );

  // Function to remove all tracked event listeners
  const removeAllEventListeners = useCallback((api: any) => {
    if (!api) return;

    eventListenersRef.current.forEach(
      ({ event, listener }: { event: any; listener: any }) => {
        api.removeEventListener(event, listener);
      }
    );
    //@ts-expect-error for now
    eventListenersRef.current = [];
  }, []);

  const initJitsiMeet = useCallback(async () => {
    console.log(`[${instanceIdRef.current}] Initializing Jitsi Meet`);

    if (
      !roomName ||
      !jitsiContainerRef.current ||
      !JitsiSingleton.scriptLoaded
    ) {
      console.log(
        `[${instanceIdRef.current}] Cannot initialize: missing requirements`
      );
      return;
    }

    if (!componentMountedRef.current) {
      console.log(
        `[${instanceIdRef.current}] Component unmounted, aborting initialization`
      );
      return;
    }

    const cleanRoomName = roomName.replace(/\s+/g, "-");
    const options = {
      roomName: cleanRoomName,
      width: "100%",
      height: "100%",
      parentNode: jitsiContainerRef.current,
      userInfo: {
        displayName: userDisplayName,
        email: userEmail,
      },
      configOverwrite: {
        prejoinPageEnabled: false,
        startWithAudioMuted: false,
        startWithVideoMuted: false,
        disableDeepLinking: true,
        // Set max listeners to avoid warnings
        maxListeners: 20,
        toolbarButtons: [
          "camera",
          "chat",
          "closedcaptions",
          "desktop",
          "download",
          "embedmeeting",
          "etherpad",
          "feedback",
          "filmstrip",
          "fullscreen",
          "hangup",
          "help",
          "invite",
          "livestreaming",
          "microphone",
          "mute-everyone",
          "mute-video-everyone",
          "participants-pane",
          "profile",
          "raisehand",
          "security",
          "select-background",
          "settings",
          "shareaudio",
          "sharedvideo",
          "shortcuts",
          "stats",
          "tileview",
          "toggle-camera",
          "videoquality",
          "__end",
          "whiteboard",
        ],
      },
      interfaceConfigOverwrite: {
        APP_NAME: "Team Meeting",
        TOOLBAR_BUTTONS: [
          "microphone",
          "camera",
          "closedcaptions",
          "desktop",
          "fullscreen",
          "fodeviceselection",
          "hangup",
          "profile",
          "chat",
          "recording",
          "livestreaming",
          "etherpad",
          "sharedvideo",
          "settings",
          "raisehand",
          "videoquality",
          "filmstrip",
          "invite",
          "feedback",
          "stats",
          "shortcuts",
          "tileview",
          "videobackgroundblur",
          "download",
          "help",
          "mute-everyone",
          "security",
          "whiteboard",
        ],
      },
    };

    try {
      // Initialize Jitsi Meet using the singleton
      const api: any = JitsiSingleton.initializeAPI(options, domain);
      console.log(`[${instanceIdRef.current}] Jitsi Meet API initialized`);

      // Add event listeners with tracking
      const handleVideoConferenceJoined = () => {
        console.log(`[${instanceIdRef.current}] Joined video conference`);
        if (componentMountedRef.current) {
          // @ts-expect-error for now
          onApiReady(api);
        }
      };

      const handleReadyToClose = () => {
        console.log(`[${instanceIdRef.current}] Ready to close`);
        if (componentMountedRef.current) {
          onMeetingEnd();
        }
      };

      addJitsiEventListener(
        api,
        "videoConferenceJoined",
        handleVideoConferenceJoined
      );
      addJitsiEventListener(api, "readyToClose", handleReadyToClose);
    } catch (error) {
      showToast("Failed to initialize Jitsi Meet","error");
    }
  }, [
    domain,
    roomName,
    userDisplayName,
    userEmail,
    onApiReady,
    onMeetingEnd,
    addJitsiEventListener,
  ]);

  useEffect(() => {
    //@ts-expect-error for now
    componentMountedRef.current = true;
    console.log(`[${instanceIdRef.current}] JitsiMeet component mounted`);

    // Load the Jitsi script
    // @ts-expect-error for now
    JitsiSingleton.loadScript(domain)
      .then(() => {
        if (componentMountedRef.current) {
          initJitsiMeet();
        }
      })
      .catch((error) => {
        showToast("Error loading Jitsi script", "error");
      });

    // Cleanup function
    return () => {
      console.log(`[${instanceIdRef.current}] JitsiMeet component unmounting`);
    //@ts-expect-error for now
      componentMountedRef.current = false;

      // Remove all event listeners
      if (JitsiSingleton.api) {
        removeAllEventListeners(JitsiSingleton.api);
      }

      // Dispose the API
      JitsiSingleton.disposeAPI();
    };
  }, [domain, initJitsiMeet, removeAllEventListeners]);

  return <div ref={jitsiContainerRef} className="w-full h-screen" />;
};

export default JitsiMeet;
