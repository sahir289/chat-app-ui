/**
 * Frontend logger utility
 * Only logs in development mode to avoid console pollution in production
 */

const isDevelopment = process.env.NODE_ENV === "development";

export const logger = {
    error: (message: string, ...args: unknown[]) => {
        if (isDevelopment) {
            console.error(message, ...args);
        }
    },
    warn: (message: string, ...args: unknown[]) => {
        if (isDevelopment) {
            console.warn(message, ...args);
        }
    },
    info: (message: string, ...args: unknown[]) => {
        if (isDevelopment) {
            console.info(message, ...args);
        }
    },
    log: (message: string, ...args: unknown[]) => {
        if (isDevelopment) {
            console.log(message, ...args);
        }
    },
    debug: (message: string, ...args: unknown[]) => {
        if (isDevelopment) {
            console.debug(message, ...args);
        }
    },
};

export default logger;

