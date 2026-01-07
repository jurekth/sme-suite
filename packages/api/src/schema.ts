import z from "zod";

export const userSchema = z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    emailVerified: z.boolean(),
    // Allow null OR undefined (optional) to fix the image error
    image: z.string().nullable().optional(),
    // Add these two fields which Better Auth returns by default
    createdAt: z.date(),
    updatedAt: z.date(),
})

export type UserSchema = z.infer<typeof userSchema>