import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { useMemo, useState } from "react";
import {
  BLOG_POST_EXCERPT_MAX_LENGTH,
  BLOG_POST_TITLE_MAX_LENGTH,
} from "@sme-suite/domain/blog-post";
import {
  normalizeRichTextContent,
  parseRichTextContent,
  richTextDocumentToPlainText,
  serializeRichTextContent,
  type RichTextDocument,
} from "@sme-suite/editor-content/rich-text";
import { toast } from "@/components/ui/toast";
import { Trans, useLingui } from "@lingui/react/macro";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { queryClient, orpc } from "@/utils/orpc";
import { SiteWrapper } from "@/components/site-wrapper";
import Loader from "@/components/loader";
import { useBlogPost } from "@f/blog/hooks/use-blog";
import { createExcerpt, slugifyBlogTitle } from "../lib/blog";
import { RichTextEditor } from "./rich-text-editor";

type BlogPostEditorProps = {
  projectId: string;
  postId: string;
};

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: "draft" | "published";
};

export function BlogPostEditor({ projectId, postId }: BlogPostEditorProps) {
  const { t } = useLingui();
  const { data: post, isLoading, error } = useBlogPost({ projectId, postId });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader message={t`Loading blog post...`} />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-destructive">
        <Trans>Error loading blog post.</Trans>
      </div>
    );
  }

  return <BlogPostForm key={post.id} projectId={projectId} postId={postId} post={post} />;
}

function BlogPostForm({
  projectId,
  postId,
  post,
}: BlogPostEditorProps & { post: BlogPost }) {
  const { t } = useLingui();
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [excerpt, setExcerpt] = useState(post.excerpt);
  const [status, setStatus] = useState<"draft" | "published">(post.status);
  const [content, setContent] = useState<RichTextDocument>(() =>
    parseRichTextContent(post.content),
  );

  const updatePost = useMutation(
    orpc.blog.update.mutationOptions({
      onSuccess: (updatedPost) => {
        queryClient.invalidateQueries({
          queryKey: orpc.blog.getAll.key({ input: { projectId } }),
        });
        queryClient.invalidateQueries({
          queryKey: orpc.blog.getOne.key({ input: { projectId, id: postId } }),
        });
        toast.success(
          updatedPost.status === "published"
            ? t`Blog post published`
            : t`Draft saved`,
        );
      },
      onError: (mutationError) => {
        toast.error(mutationError.message);
      },
    }),
  );

  const serializedContent = useMemo(() => serializeRichTextContent(content), [content]);
  const savedSerializedContent = useMemo(
    () => normalizeRichTextContent(post.content),
    [post.content],
  );
  const derivedExcerpt = useMemo(
    () => createExcerpt(richTextDocumentToPlainText(content), ""),
    [content],
  );

  const isDirty =
    title !== post.title ||
    slug !== post.slug ||
    excerpt !== post.excerpt ||
    serializedContent !== savedSerializedContent ||
    status !== post.status;

  const handleTitleChange = (value: string) => {
    const oldAutoSlug = slugifyBlogTitle(title);
    const isAutoSlug = !slug || slug === oldAutoSlug;

    setTitle(value);

    if (isAutoSlug) {
      setSlug(slugifyBlogTitle(value));
    }
  };

  const handleSave = () => {
    updatePost.mutate({
      id: postId,
      projectId,
      title: title.trim(),
      slug: slug.trim(),
      excerpt: excerpt.trim(),
      content: serializedContent,
      status,
    });
  };

  return (
    <div className="flex h-full flex-col">
      <SiteWrapper title="Blog Editor">
        <div className="mx-auto flex h-full w-full max-w-4xl flex-col gap-6 p-6">
          <div className="flex items-center justify-between">
            <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
              <Link to="/project/$projectId/blog" params={{ projectId }}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                <Trans>Back</Trans>
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-normal text-muted-foreground">
                {status === "published" ? <Trans>Published</Trans> : <Trans>Draft</Trans>}
              </Badge>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={
                  updatePost.isPending || !title.trim() || !slug.trim() || !isDirty
                }
              >
                <Save className="mr-2 h-4 w-4" />
                {updatePost.isPending ? <Trans>Saving...</Trans> : <Trans>Save changes</Trans>}
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-8 pb-12">
            <div className="space-y-4">
              <Input
                value={title}
                onChange={(event) => handleTitleChange(event.target.value)}
                maxLength={BLOG_POST_TITLE_MAX_LENGTH}
                placeholder={t`Post title`}
                className="border-0 bg-transparent px-0 text-4xl font-bold tracking-tight shadow-none focus-visible:ring-0"
              />
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <div className="flex flex-1 items-center gap-2 text-sm text-muted-foreground">
                  <span>/</span>
                  <Input
                    value={slug}
                    onChange={(event) => setSlug(slugifyBlogTitle(event.target.value))}
                    placeholder={t`post-slug`}
                    className="h-8 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
                  />
                </div>
                <Select
                  value={status}
                  onValueChange={(value: "draft" | "published") => setStatus(value)}
                >
                  <SelectTrigger className="h-8 w-[130px] border-0 bg-transparent shadow-none focus:ring-0 text-sm font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft"><Trans>Draft</Trans></SelectItem>
                    <SelectItem value="published"><Trans>Published</Trans></SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="post-excerpt" className="text-xs font-medium uppercase text-muted-foreground tracking-wider">
                  <Trans>Excerpt</Trans>
                </Label>
                <Textarea
                  id="post-excerpt"
                  value={excerpt}
                  onChange={(event) => setExcerpt(event.target.value)}
                  maxLength={BLOG_POST_EXCERPT_MAX_LENGTH}
                  placeholder={t`A brief summary of the post...`}
                  className="resize-none border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 text-lg leading-relaxed text-muted-foreground"
                  rows={2}
                />
              </div>

              <RichTextEditor
                initialValue={content}
                onChange={setContent}
                projectId={projectId}
                placeholder={t`Start writing...`}
              />
            </div>
          </div>
        </div>
      </SiteWrapper>
    </div>
  );
}
