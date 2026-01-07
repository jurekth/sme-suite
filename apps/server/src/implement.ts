import { type RouterClient } from "@orpc/server";
import { publicProcedure, protectedProcedure } from "./auth";
import { todo } from "@sme-suite/db/schema/todo";
import { db } from "@sme-suite/db";
import { createSite, getAllSites } from "./site";

const getAllTodo = publicProcedure.todo.getAll
    .handler(async () => {
        return await db.select().from(todo);
    })

const healthCheck = publicProcedure.healthCheck
    .handler(() => { 
        return "OK"
    })

const privateData = protectedProcedure.privateData
    .handler(async ({ context }) => {
        return {
            message: "my message",
            user: context.session?.user
        }
    })

export const appRouter = publicProcedure.router({
    todo: {
        getAll: getAllTodo
    },
    privateData: privateData,
    healthCheck: healthCheck,
    site: {
        create: createSite,
        getAll: getAllSites
    }
})

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;