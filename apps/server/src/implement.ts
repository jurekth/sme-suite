import { type RouterClient } from "@orpc/server";
import { publicProcedure } from "./auth";
import { createProject, getAllProjects, getOneProject, updateProject, publishProject, deleteProject } from "./project";
import { pageRouter } from "./page";
import { analyticsRouter } from "./analytics";
import { mediaRouter } from "./media";
import { blogRouter } from "./blog";
import { siteLayoutRouter } from "./site-layout";
import { formRouter } from "./form";
import { assistantRouter } from "./assistant";
import {
    checkProjectDomain,
    deleteProjectDomain,
    getProjectDomain,
    upsertProjectDomain,
} from "./project-domain";

export const appRouter = publicProcedure.router({
    project: {
        create: createProject,
        getAll: getAllProjects,
        getOne: getOneProject,
        update: updateProject,
        publish: publishProject,
        getDomain: getProjectDomain,
        upsertDomain: upsertProjectDomain,
        checkDomain: checkProjectDomain,
        deleteDomain: deleteProjectDomain,
        delete: deleteProject
    },
    page: pageRouter,
    siteLayout: siteLayoutRouter,
    analytics: analyticsRouter,
    media: mediaRouter,
    blog: blogRouter,
    form: formRouter,
    assistant: assistantRouter,
})

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
