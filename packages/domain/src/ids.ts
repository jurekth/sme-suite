import z from "zod";

export const ProjectIdSchema = z.uuid().brand("ProjectId");
export type ProjectId = z.infer<typeof ProjectIdSchema>;

export const ProjectDomainIdSchema = z.uuid().brand("ProjectDomainId");
export type ProjectDomainId = z.infer<typeof ProjectDomainIdSchema>;

export const ProjectMemberIdSchema = z.uuid().brand("ProjectMemberId");
export type ProjectMemberId = z.infer<typeof ProjectMemberIdSchema>;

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

export const ContactIdSchema = z.uuid().brand("ContactId");
export type ContactId = z.infer<typeof ContactIdSchema>;

export const ContactPointIdSchema = z.uuid().brand("ContactPointId");
export type ContactPointId = z.infer<typeof ContactPointIdSchema>;

export const PipelineIdSchema = z.uuid().brand("PipelineId");
export type PipelineId = z.infer<typeof PipelineIdSchema>;

export const PipelineStageIdSchema = z.uuid().brand("PipelineStageId");
export type PipelineStageId = z.infer<typeof PipelineStageIdSchema>;

export const ActivityIdSchema = z.uuid().brand("ActivityId");
export type ActivityId = z.infer<typeof ActivityIdSchema>;

export const OriginIdSchema = z.uuid().brand("OriginId");
export type OriginId = z.infer<typeof OriginIdSchema>;

export const SubscriptionIdSchema = z.string().brand("SubscriptionId");
export type SubscriptionId = z.infer<typeof SubscriptionIdSchema>;
