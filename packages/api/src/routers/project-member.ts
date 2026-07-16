import z from "zod";
import { authorizedContractBase } from "./base";
import { ProjectIdSchema, UserIdSchema } from "@sme-suite/domain";

const projectMemberSchema = z.object({
    userId: UserIdSchema,
    name: z.string(),
    email: z.string(),
    role: z.enum(["owner", "member"]),
});

const listProjectMembers = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Project not found"
        }
    })
    .input(z.object({
        projectId: ProjectIdSchema,
    }))
    .output(z.array(projectMemberSchema))

const addProjectMember = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Project not found"
        },
        USER_NOT_FOUND: {
            message: "No account exists with that email"
        },
        ALREADY_MEMBER: {
            message: "That user is already a member of this project"
        },
        UPGRADE_REQUIRED: {
            message: "Adding members requires a Pro plan"
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        email: z.string().email(),
    }))
    .output(projectMemberSchema)

const removeProjectMember = authorizedContractBase
    .errors({
        NOT_FOUND: {
            message: "Project not found"
        },
    })
    .input(z.object({
        projectId: ProjectIdSchema,
        userId: UserIdSchema,
    }))
    .output(z.object({ success: z.boolean() }))

export const projectMemberContract = {
    list: listProjectMembers,
    add: addProjectMember,
    remove: removeProjectMember,
}
