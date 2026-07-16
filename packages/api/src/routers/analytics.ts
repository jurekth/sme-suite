import z from "zod";
import { authorizedContractBase } from "./base";
import { oc } from "@orpc/contract";
import { ProjectIdSchema } from "@sme-suite/domain";

const trackEvent = oc
    .input(z.object({
        projectId: ProjectIdSchema,
        sessionId: z.string().uuid(),
        eventType: z.string(),
        eventName: z.string().optional(),
        url: z.string().url(),
        referrer: z.string().optional(),
        userAgent: z.string().optional(),
        // Optional client hints
        deviceType: z.string().optional(),
        countryCode: z.string().optional(),
        browser: z.string().optional(),
        os: z.string().optional(),
    }))
    .output(z.object({ success: z.boolean() }))

const getDashboardStats = authorizedContractBase
    .input(z.object({
        projectId: ProjectIdSchema,
        from: z.string().datetime().optional(),
        to: z.string().datetime().optional()
    }))
    .output(z.object({
        kpi: z.object({
            visitors: z.number(),
            pageviews: z.number(),
            bounceRate: z.number(),
            avgDuration: z.number(),
            activeNow: z.number(),
            experienceScore: z.number()
        }),
        traffic: z.array(z.object({
            date: z.string(),
            visitors: z.number(),
            sessions: z.number(),
            bounceRate: z.number(),
            avgDuration: z.number()
        })),
        activity: z.array(z.object({
            slot: z.number(),
            sessions: z.number()
        })),
        sources: z.array(z.object({
            name: z.string(),
            value: z.number()
        })),
        pages: z.array(z.object({
            name: z.string(),
            value: z.number()
        })),
        devices: z.array(z.object({
            name: z.string(),
            value: z.number()
        })),
        countries: z.array(z.object({
            name: z.string(),
            value: z.number()
        }))
    }))

export const analyticsContract = {
    trackEvent,
    getDashboardStats
}
