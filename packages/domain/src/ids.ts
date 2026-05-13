import z from "zod";

export const ProjectIdSchema = z.uuid().brand("ProjectId");
export type ProjectId = z.infer<typeof ProjectIdSchema>;

export const ProjectDomainIdSchema = z.uuid().brand("ProjectDomainId");
export type ProjectDomainId = z.infer<typeof ProjectDomainIdSchema>;

export const UserIdSchema = z.string().brand("UserId")
export type UserId = z.infer<typeof UserIdSchema>

export const PageIdSchema = z.uuid().brand("PageId");
export type PageId = z.infer<typeof PageIdSchema>;

export const SiteLayoutIdSchema = z.uuid().brand("SiteLayoutId");
export type SiteLayoutId = z.infer<typeof SiteLayoutIdSchema>;

export const BlogPostIdSchema = z.uuid().brand("BlogPostId");
export type BlogPostId = z.infer<typeof BlogPostIdSchema>;

export const MediaIdSchema = z.uuid().brand("MediaId");
export type MediaId = z.infer<typeof MediaIdSchema>;

// Form-related IDs
export const FormIdSchema = z.uuid().brand("FormId");
export type FormId = z.infer<typeof FormIdSchema>;

export const FormFieldIdSchema = z.uuid().brand("FormFieldId");
export type FormFieldId = z.infer<typeof FormFieldIdSchema>;

export const SubmissionIdSchema = z.uuid().brand("SubmissionId");
export type SubmissionId = z.infer<typeof SubmissionIdSchema>;

export const SubscriptionIdSchema = z.string().brand("SubscriptionId");
export type SubscriptionId = z.infer<typeof SubscriptionIdSchema>;

export const AssistantThreadIdSchema = z.uuid().brand("AssistantThreadId");
export type AssistantThreadId = z.infer<typeof AssistantThreadIdSchema>;

export const AssistantMessageIdSchema = z.uuid().brand("AssistantMessageId");
export type AssistantMessageId = z.infer<typeof AssistantMessageIdSchema>;
