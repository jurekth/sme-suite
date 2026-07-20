import { type RouterClient } from "@orpc/server";
import { publicProcedure } from "./auth";
import { createProject, getAllProjects, getOneProject, updateProject, publishProject, discardProjectDraft, getProjectPublishState, deleteProject, getProjectPlanHandler } from "./project";
import { listProjectMembers, addProjectMember, removeProjectMember } from "./project-member";
import { pageRouter } from "./page";
import { analyticsRouter } from "./analytics";
import { mediaRouter } from "./media";
import { blogRouter } from "./blog";
import { siteLayoutRouter } from "./site-layout";
import { formRouter } from "./form";
import { crmRouter } from "./crm/handlers";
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
        discardDraft: discardProjectDraft,
        publishState: getProjectPublishState,
        getPlan: getProjectPlanHandler,
        getDomain: getProjectDomain,
        upsertDomain: upsertProjectDomain,
        checkDomain: checkProjectDomain,
        deleteDomain: deleteProjectDomain,
        delete: deleteProject
    },
    projectMember: {
        list: listProjectMembers,
        add: addProjectMember,
        remove: removeProjectMember,
    },
    page: pageRouter,
    siteLayout: siteLayoutRouter,
    analytics: analyticsRouter,
    media: mediaRouter,
    blog: blogRouter,
    form: formRouter,
    crm: crmRouter,
})

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
