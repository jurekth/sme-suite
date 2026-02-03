/**
 * Simple logger utility with structured output
 * 
 * In development: colorful console output
 * In production: JSON format for log aggregation
 */

import { env } from "@sme-suite/env/server";

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogContext {
    [key: string]: unknown;
}

const LOG_COLORS = {
    debug: "\x1b[36m", // Cyan
    info: "\x1b[32m",  // Green
    warn: "\x1b[33m",  // Yellow
    error: "\x1b[31m", // Red
    reset: "\x1b[0m",
    dim: "\x1b[2m",
    bold: "\x1b[1m",
};

const LOG_LEVELS: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};

// Default to "info" in production, "debug" in development
const currentLevel = env.NODE_ENV === "production" ? "info" : "debug";

function shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
}

function formatMessage(
    level: LogLevel,
    module: string,
    message: string,
    context?: LogContext
): string {
    const timestamp = new Date().toISOString();
    
    if (env.NODE_ENV === "production") {
        // JSON format for production
        return JSON.stringify({
            timestamp,
            level,
            module,
            message,
            ...context,
        });
    }
    
    // Pretty format for development
    const color = LOG_COLORS[level];
    const levelStr = level.toUpperCase().padEnd(5);
    const moduleStr = `[${module}]`;
    
    let output = `${LOG_COLORS.dim}${timestamp}${LOG_COLORS.reset} ${color}${levelStr}${LOG_COLORS.reset} ${LOG_COLORS.bold}${moduleStr}${LOG_COLORS.reset} ${message}`;
    
    if (context && Object.keys(context).length > 0) {
        const contextStr = Object.entries(context)
            .map(([k, v]) => `${LOG_COLORS.dim}${k}=${LOG_COLORS.reset}${JSON.stringify(v)}`)
            .join(" ");
        output += ` ${contextStr}`;
    }
    
    return output;
}

function log(level: LogLevel, module: string, message: string, context?: LogContext): void {
    if (!shouldLog(level)) return;
    
    const formatted = formatMessage(level, module, message, context);
    
    switch (level) {
        case "error":
            console.error(formatted);
            break;
        case "warn":
            console.warn(formatted);
            break;
        default:
            console.log(formatted);
    }
}

/**
 * Create a logger instance for a specific module
 * 
 * @example
 * ```ts
 * const log = createLogger("imgproxy");
 * log.info("Processing image", { s3Key: "...", preset: "thumbnail" });
 * log.warn("Imgproxy not configured, using fallback");
 * ```
 */
export function createLogger(module: string) {
    return {
        debug: (message: string, context?: LogContext) => log("debug", module, message, context),
        info: (message: string, context?: LogContext) => log("info", module, message, context),
        warn: (message: string, context?: LogContext) => log("warn", module, message, context),
        error: (message: string, context?: LogContext) => log("error", module, message, context),
    };
}

export default createLogger;
