import { type RouterClient } from "@orpc/server";
import { publicProcedure } from "./auth";
import { createProject, getAllProjects, getOneProject, updateProject } from "./project";
import { createPage, deletePage, getAllPages, getOnePage, updatePage, getPageBySlug } from "./page";
import { trackEvent, getDashboardStats } from "./analytics";
import { 
    requestUploadUrl, 
    confirmUpload, 
    getAllMedia, 
    getOneMedia, 
    updateMedia, 
    deleteMedia,
    getDownloadUrl
} from "./media";

export const appRouter = publicProcedure.router({
    project: {
        create: createProject,
        getAll: getAllProjects,
        getOne: getOneProject,
        update: updateProject
    },
    page: {
        create: createPage,
        getAll: getAllPages,
        delete: deletePage,
        getOne: getOnePage,
        getBySlug: getPageBySlug,
        update: updatePage
    },
    analytics: {
        trackEvent: trackEvent,
        getDashboardStats: getDashboardStats
    },
    media: {
        requestUploadUrl: requestUploadUrl,
        confirmUpload: confirmUpload,
        getAll: getAllMedia,
        getOne: getOneMedia,
        update: updateMedia,
        delete: deleteMedia,
        getDownloadUrl: getDownloadUrl
    }
})

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
