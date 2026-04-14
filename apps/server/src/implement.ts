import { type RouterClient } from "@orpc/server";
import { publicProcedure } from "./auth";
import { createProject, getAllProjects, getOneProject, updateProject, publishProject } from "./project";
import { createPage, deletePage, getAllPages, getOnePage, updatePage, getPageBySlug } from "./page";
import { trackEvent, getDashboardStats } from "./analytics";
import {
    requestMediaUrl,
    requestUploadUrl,
    confirmUpload,
    getAllMedia,
    getOneMedia,
    updateMedia,
    deleteMedia
} from "./media";
import { createBlogPost, deleteBlogPost, getAllBlogPosts, getOneBlogPost, updateBlogPost } from "./blog";
import { getActiveSubscription, getCheckoutUrl, getPortalUrl } from "./subscription";

export const appRouter = publicProcedure.router({
    project: {
        create: createProject,
        getAll: getAllProjects,
        getOne: getOneProject,
        update: updateProject,
        publish: publishProject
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
        requestMediaUrl: requestMediaUrl,
        requestUploadUrl: requestUploadUrl,
        confirmUpload: confirmUpload,
        getAll: getAllMedia,
        getOne: getOneMedia,
        update: updateMedia,
        delete: deleteMedia
    },
    blog: {
        create: createBlogPost,
        getAll: getAllBlogPosts,
        getOne: getOneBlogPost,
        update: updateBlogPost,
        delete: deleteBlogPost,
    },
    subscription: {
        getActive: getActiveSubscription,
        getCheckoutUrl: getCheckoutUrl,
        getPortalUrl: getPortalUrl,
    }
})

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
