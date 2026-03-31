type LoggerMethod = (...args: any[]) => void;

interface Logger {
  log: LoggerMethod;
  warn: LoggerMethod;
  error: LoggerMethod;
  info: LoggerMethod;
  debug: LoggerMethod;
}

export const logger: Logger = {
  log: (...args: any[]): void => {
    if (process.env.NODE_ENV !== "production") {
      try {
        // Simple version - just log the first argument normally, stringify the rest
        const firstArg = args[0];
        const restArgs = args.slice(1).map((arg) => {
          if (typeof arg === "object" && arg !== null) {
            return JSON.stringify(arg, null, 2);
          }
          return arg;
        });
        console.log(firstArg, ...restArgs);
      } catch (e) {
        console.log(
          "Logging error:",
          e instanceof Error ? e.message : String(e)
        );
      }
    }
  },

  warn: (...args: any[]): void => {
    if (process.env.NODE_ENV !== "production") {
      try {
        console.warn(...args);
      } catch (e) {
        console.warn(
          "Warning log error:",
          e instanceof Error ? e.message : String(e)
        );
      }
    }
  },

  error: (...args: any[]): void => {
    // Always log errors, even in production
    try {
      console.error(...args);
    } catch (e) {
      console.error(
        "Error log error:",
        e instanceof Error ? e.message : String(e)
      );
    }
  },

  info: (...args: any[]): void => {
    if (process.env.NODE_ENV !== "production") {
      try {
        console.info(...args);
      } catch (e) {
        console.info(
          "Info log error:",
          e instanceof Error ? e.message : String(e)
        );
      }
    }
  },

  debug: (...args: any[]): void => {
    if (process.env.NODE_ENV !== "production") {
      try {
        console.debug(...args);
      } catch (e) {
        console.debug(
          "Debug log error:",
          e instanceof Error ? e.message : String(e)
        );
      }
    }
  },
};

/**
 * Create a logger factory that can generate namespaced loggers
 */
export function createNamespacedLogger(namespace: string): Logger {
  return {
    log: (...args: any[]): void => logger.log(`[${namespace}]`, ...args),
    warn: (...args: any[]): void => logger.warn(`[${namespace}]`, ...args),
    error: (...args: any[]): void => logger.error(`[${namespace}]`, ...args),
    info: (...args: any[]): void => logger.info(`[${namespace}]`, ...args),
    debug: (...args: any[]): void => logger.debug(`[${namespace}]`, ...args),
  };
}

/**
 * For easy module import throughout the app
 */
export default logger;
