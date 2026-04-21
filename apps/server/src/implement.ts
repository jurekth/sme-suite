import { type RouterClient } from "@orpc/server";
import { publicProcedure } from "./auth";
import { createProject, getAllProjects, getOneProject, updateProject, publishProject } from "./project";
import { pageRouter } from "./page";
import { analyticsRouter } from "./analytics";
import { mediaRouter } from "./media";
import { blogRouter } from "./blog";

export const appRouter = publicProcedure.router({
    project: {
        create: createProject,
        getAll: getAllProjects,
        getOne: getOneProject,
        update: updateProject,
        publish: publishProject
    },
    page: pageRouter,
    analytics: analyticsRouter,
    media: mediaRouter,
    blog: blogRouter,
})

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
