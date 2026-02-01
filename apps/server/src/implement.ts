import { type RouterClient } from "@orpc/server";
import { publicProcedure, protectedProcedure } from "./auth";
import { todo } from "@sme-suite/db/schema/todo";
import { db } from "@sme-suite/db";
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
import {
    createForm,
    getForm,
    getFormsByProject,
    updateForm,
    deleteForm,
    addField,
    updateField,
    removeField,
    reorderFields,
    submitForm,
    getSubmissions,
    getSubmission,
    deleteSubmission,
    exportSubmissions
} from "./form";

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
    },
    form: {
        create: createForm,
        getOne: getForm,
        getByProject: getFormsByProject,
        update: updateForm,
        delete: deleteForm,
        addField: addField,
        updateField: updateField,
        removeField: removeField,
        reorderFields: reorderFields,
        submit: submitForm,
        getSubmissions: getSubmissions,
        getSubmission: getSubmission,
        deleteSubmission: deleteSubmission,
        exportSubmissions: exportSubmissions
    }
})

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
