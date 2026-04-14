import { Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlignLeft,
  ArrowLeft,
  Bold,
  CalendarCheck2,
  Heading1,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Save,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState, type ComponentType } from "react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { queryClient, orpc } from "@/utils/orpc";
import {
  createExcerpt,
  estimateReadingMinutes,
  formatRelativeDate,
  slugifyBlogTitle,
} from "../lib/blog";

type BlogPostEditorProps = {
  projectId: string;
  postId: string;
};

export function BlogPostEditor({ projectId, postId }: BlogPostEditorProps) {
  const { data: post, isLoading, error } = useQuery(
    orpc.blog.getOne.queryOptions({
      input: { id: postId },
    }),
  );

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
          queryKey: orpc.blog.getOne.key({ input: { id: postId } }),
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

  const readingTime = useMemo(() => estimateReadingMinutes(content), [content]);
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
      <div className="flex h-full items-center justify-center p-6 text-muted-foreground">
        Loading blog post...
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
      <SiteHeader
        title="Blog Editor"
        right={
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              {status === "published" ? "Published" : "Draft"}
            </Badge>
            <Button asChild variant="ghost" size="sm">
              <Link to="/project/$projectId/blog" params={{ projectId }}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to blog
              </Link>
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={
                updatePost.isPending || !title.trim() || !slug.trim() || !isDirty
              }
            >
              <Save className="mr-2 h-4 w-4" />
              {updatePost.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        }
      />

      <div className="mx-auto grid h-full w-full max-w-7xl gap-6 overflow-auto p-6 xl:grid-cols-[1.45fr_0.55fr]">
        <div className="grid gap-6">
          <Card className="border">
            <CardHeader className="gap-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-xl">Compose</CardTitle>
                  <CardDescription>
                    The toolbar previews richer editing affordances, but content
                    is stored as plain text for now.
                  </CardDescription>
                </div>
                <Badge variant="outline">Text-only storage</Badge>
              </div>
              <div className="flex flex-wrap gap-3 rounded-2xl border bg-muted/25 p-3">
                <ToggleGroup type="multiple" variant="outline" size="sm" disabled>
                  <ToggleGroupItem value="h1" aria-label="Heading 1">
                    <Heading1 className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="h2" aria-label="Heading 2">
                    <Heading2 className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="bold" aria-label="Bold">
                    <Bold className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="italic" aria-label="Italic">
                    <Italic className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="quote" aria-label="Quote">
                    <Quote className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="list" aria-label="List">
                    <List className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="ordered" aria-label="Ordered list">
                    <ListOrdered className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="link" aria-label="Link">
                    <Link2 className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="image" aria-label="Image">
                    <ImagePlus className="h-4 w-4" />
                  </ToggleGroupItem>
                </ToggleGroup>
                <Separator orientation="vertical" className="hidden h-8 md:block" />
                <Select disabled value="paragraph">
                  <SelectTrigger className="w-[180px] bg-background">
                    <SelectValue placeholder="Paragraph" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paragraph">Paragraph</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="secondary" size="sm" disabled>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Formatting soon
                </Button>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="post-title">Title</Label>
                <Input
                  id="post-title"
                  value={title}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  placeholder="Write a strong headline"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="post-slug">Slug</Label>
                  <Input
                    id="post-slug"
                    value={slug}
                    onChange={(event) => setSlug(slugifyBlogTitle(event.target.value))}
                    placeholder="strong-headline"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="post-status">Status</Label>
                  <Select
                    value={status}
                    onValueChange={(value: "draft" | "published") => setStatus(value)}
                  >
                    <SelectTrigger id="post-status" className="w-full bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="post-excerpt">Excerpt</Label>
                <Textarea
                  id="post-excerpt"
                  value={excerpt}
                  onChange={(event) => setExcerpt(event.target.value)}
                  placeholder="Short summary shown in post cards and lists"
                  rows={3}
                />
                {!excerpt.trim() && derivedExcerpt ? (
                  <p className="text-xs text-muted-foreground">
                    Suggested from body text: {derivedExcerpt}
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="post-content">Body</Label>
                <Textarea
                  id="post-content"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Write the article body here. Plain text only for now."
                  rows={20}
                  className="min-h-[480px] resize-y bg-background"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6">
          <Card className="border">
            <CardHeader>
              <CardTitle className="text-base">Post stats</CardTitle>
              <CardDescription>Live editorial signals while you write.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <InfoStat
                label="Reading time"
                value={`${readingTime} min`}
                icon={AlignLeft}
              />
              <InfoStat
                label="Updated"
                value={formatRelativeDate(post.updatedAt)}
                icon={CalendarCheck2}
              />
              <InfoStat
                label="Status"
                value={status}
                icon={Save}
              />
            </CardContent>
          </Card>

          <Card className="border">
            <CardHeader>
              <CardTitle className="text-base">Preview notes</CardTitle>
              <CardDescription>
                These controls are visual scaffolding for the future rich text
                editor.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                Formatting buttons are intentionally non-functional until rich
                text content is implemented.
              </p>
              <p>
                The saved body remains a single plain text field, so transport
                and persistence stay simple.
              </p>
              <p>
                Published posts currently affect status in the dashboard and API
                only.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function InfoStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-muted/35 p-4">
      <div className="rounded-xl border bg-background p-3">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </p>
        <p className="text-lg font-semibold capitalize">{value}</p>
      </div>
    </div>
  );
}
