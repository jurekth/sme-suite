import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "@/components/ui/toast";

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

type BlogPostEditorProps = {
  projectId: string;
  postId: string;
};

export function BlogPostEditor({ projectId, postId }: BlogPostEditorProps) {
  const { data: post, isLoading, error } = useBlogPost({ projectId, postId });

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");

  useEffect(() => {
    if (!post) {
      return;
    }

    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setStatus(post.status);
  }, [post]);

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
            ? "Blog post published"
            : "Draft saved",
        );
      },
      onError: (mutationError) => {
        toast.error(mutationError.message);
      },
    }),
  );

  const derivedExcerpt = useMemo(() => createExcerpt(content, ""), [content]);
  const isDirty = post
    ? title !== post.title ||
      slug !== post.slug ||
      excerpt !== post.excerpt ||
      content !== post.content ||
      status !== post.status
    : false;

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader message="Loading blog post..." />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-destructive">
        Error loading blog post.
      </div>
    );
  }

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
      content,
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
                Back
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-normal text-muted-foreground">
                {status === "published" ? "Published" : "Draft"}
              </Badge>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={
                  updatePost.isPending || !title.trim() || !slug.trim() || !isDirty
                }
              >
                <Save className="mr-2 h-4 w-4" />
                {updatePost.isPending ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-8 pb-12">
            <div className="space-y-4">
              <Input
                value={title}
                onChange={(event) => handleTitleChange(event.target.value)}
                placeholder="Post title"
                className="border-0 bg-transparent px-0 text-4xl font-bold tracking-tight shadow-none focus-visible:ring-0"
              />
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <div className="flex flex-1 items-center gap-2 text-sm text-muted-foreground">
                  <span>/</span>
                  <Input
                    value={slug}
                    onChange={(event) => setSlug(slugifyBlogTitle(event.target.value))}
                    placeholder="post-slug"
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
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="post-excerpt" className="text-xs font-medium uppercase text-muted-foreground tracking-wider">
                  Excerpt
                </Label>
                <Textarea
                  id="post-excerpt"
                  value={excerpt}
                  onChange={(event) => setExcerpt(event.target.value)}
                  placeholder="A brief summary of the post..."
                  className="resize-none border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 text-lg leading-relaxed text-muted-foreground"
                  rows={2}
                />
                {!excerpt.trim() && derivedExcerpt ? (
                  <p className="text-xs text-muted-foreground">
                    Suggested from body text: {derivedExcerpt}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="post-content" className="sr-only">Body</Label>
                <Textarea
                  id="post-content"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Start writing..."
                  className="min-h-[60vh] resize-y border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 text-lg leading-relaxed"
                />
              </div>
            </div>
          </div>
        </div>
      </SiteWrapper>
    </div>
  );
}
