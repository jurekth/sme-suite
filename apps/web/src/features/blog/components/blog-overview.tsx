import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  BookOpenText,
  CalendarClock,
  Eye,
  FilePenLine,
  MoreHorizontal,
  PenSquare,
  Plus,
  Rocket,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState, type ComponentType, type FormEvent } from "react";
import { toast } from "sonner";

import { SiteWrapper } from "@/components/site-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { queryClient, orpc } from "@/utils/orpc";
import { cn } from "@/lib/utils";
import {
  createExcerpt,
  estimateReadingMinutes,
  formatRelativeDate,
  slugifyBlogTitle,
} from "../lib/blog";

type BlogOverviewProps = {
  projectId: string;
};

type BlogPost = {
  id: string;
  projectId: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: "draft" | "published";
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export function BlogOverview({ projectId }: BlogOverviewProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: posts, isLoading, error } = useQuery(
    orpc.blog.getAll.queryOptions({
      input: { projectId },
    }),
  );

  const filteredPosts = useMemo(() => {
    const items = posts ?? [];

    if (!query.trim()) {
      return items;
    }

    const term = query.toLowerCase();
    return items.filter((post) => {
      return [post.title, post.slug, post.excerpt, post.content]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [posts, query]);

  const stats = useMemo(() => {
    const items = posts ?? [];
    const published = items.filter((post) => post.status === "published");
    const totalWords = items.reduce((sum, post) => {
      return sum + post.content.trim().split(/\s+/).filter(Boolean).length;
    }, 0);
    const latest = items[0] ?? null;

    return {
      total: items.length,
      published: published.length,
      drafts: items.length - published.length,
      totalWords,
      latest,
    };
  }, [posts]);

  const chartData = useMemo(() => {
    const items = posts ?? [];
    const today = new Date();
    const buckets = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(today);
      day.setDate(today.getDate() - (6 - index));
      const key = day.toISOString().slice(0, 10);

      return {
        date: key,
        label: day.toLocaleDateString("en-US", { weekday: "short" }),
        drafts: 0,
        published: 0,
      };
    });

    const bucketMap = new Map(buckets.map((entry) => [entry.date, entry]));

    for (const post of items) {
      const key = new Date(post.updatedAt).toISOString().slice(0, 10);
      const bucket = bucketMap.get(key);

      if (!bucket) {
        continue;
      }

      if (post.status === "published") {
        bucket.published += 1;
      } else {
        bucket.drafts += 1;
      }
    }

    return buckets;
  }, [posts]);

  if (isLoading) {
    return (
      <SiteWrapper title="Blog">
        <div className="flex h-full items-center justify-center p-6 text-muted-foreground">
          Loading blog posts...
        </div>
      </SiteWrapper>
    );
  }

  if (error) {
    return (
      <SiteWrapper title="Blog">
        <div className="flex h-full items-center justify-center p-6 text-destructive">
          Error loading blog posts.
        </div>
      </SiteWrapper>
    );
  }

  return (
    <SiteWrapper title="Blog">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
        <section className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
          <Card className="overflow-hidden border bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950 text-slate-50">
            <CardHeader className="gap-4">
              <div className="flex items-center justify-between gap-3">
                <Badge className="bg-white/12 text-white hover:bg-white/12">
                  Editorial Hub
                </Badge>
                <Badge
                  variant="outline"
                  className="border-white/20 bg-white/8 text-white"
                >
                  {stats.total} posts
                </Badge>
              </div>
              <div className="space-y-2">
                <CardTitle className="text-3xl tracking-tight">
                  Blog overview built for writing momentum
                </CardTitle>
                <CardDescription className="max-w-2xl text-slate-300">
                  Draft, refine, and publish from one place. The overview keeps
                  recent changes, output, and publishing balance visible without
                  burying post actions.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <MetricPill
                label="Published"
                value={stats.published.toString()}
                tone="light"
              />
              <MetricPill
                label="Drafts"
                value={stats.drafts.toString()}
                tone="light"
              />
              <MetricPill
                label="Words"
                value={stats.totalWords.toLocaleString()}
                tone="light"
              />
            </CardContent>
            <CardFooter className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setIsCreateOpen(true)} size="sm">
                <Plus className="mr-2 h-4 w-4" />
                New post
              </Button>
              {stats.latest ? (
                <Button
                  asChild
                  size="sm"
                  variant="secondary"
                  className="bg-white/10 text-white hover:bg-white/15"
                >
                  <Link
                    to="/project/$projectId/blog/$postId"
                    params={{ projectId, postId: stats.latest.id }}
                  >
                    Continue latest
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : null}
            </CardFooter>
          </Card>

          <Card className="border">
            <CardHeader>
              <CardTitle className="text-base">Recent output</CardTitle>
              <CardDescription>
                Updated activity over the last seven days.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="blogPublished" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fb923c" stopOpacity={0.85} />
                      <stop offset="95%" stopColor="#fb923c" stopOpacity={0.08} />
                    </linearGradient>
                    <linearGradient id="blogDrafts" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#64748b" stopOpacity={0.7} />
                      <stop offset="95%" stopColor="#64748b" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="published"
                    stroke="#fb923c"
                    fill="url(#blogPublished)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="drafts"
                    stroke="#64748b"
                    fill="url(#blogDrafts)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <Card className="border">
            <CardHeader className="gap-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle className="text-xl">All posts</CardTitle>
                  <CardDescription>
                    Search, scan, and jump directly into editing.
                  </CardDescription>
                </div>
                <div className="relative w-full md:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search posts"
                    className="pl-9"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {filteredPosts.map((post, index) => (
                <BlogPostCard
                  key={post.id}
                  projectId={projectId}
                  post={post}
                  featured={index === 0}
                  onEdit={() => {
                    navigate({
                      to: "/project/$projectId/blog/$postId",
                      params: { projectId, postId: post.id },
                    });
                  }}
                />
              ))}
              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className={cn(
                  "flex min-h-64 flex-col items-start justify-between rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-left transition hover:border-primary/40 hover:bg-muted/60",
                  filteredPosts.length === 0 ? "md:col-span-2" : "",
                )}
              >
                <div className="rounded-full border bg-background p-3">
                  <Plus className="h-5 w-5" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-semibold">Start a new story</p>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    Create a fresh post and open the text editor immediately.
                  </p>
                </div>
              </button>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            <Card className="border">
              <CardHeader>
                <CardTitle className="text-base">Editorial cadence</CardTitle>
                <CardDescription>
                  Quick view of the current publishing mix.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                <CompactStat
                  icon={Rocket}
                  label="Published"
                  value={`${stats.published}`}
                  hint="Visible on the live site when rendering is added"
                />
                <CompactStat
                  icon={FilePenLine}
                  label="Drafts"
                  value={`${stats.drafts}`}
                  hint="Ready for review and revision"
                />
                <CompactStat
                  icon={BookOpenText}
                  label="Avg. reading time"
                  value={
                    stats.total > 0
                      ? `${Math.max(
                          1,
                          Math.round(
                            (posts ?? []).reduce((sum, post) => {
                              return sum + estimateReadingMinutes(post.content);
                            }, 0) / stats.total,
                          ),
                        )} min`
                      : "0 min"
                  }
                  hint="Estimated from current text content"
                />
              </CardContent>
            </Card>

            <Card className="border">
              <CardHeader>
                <CardTitle className="text-base">Latest change</CardTitle>
                <CardDescription>
                  Keep momentum on the most recently edited post.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {stats.latest ? (
                  <div className="space-y-4 rounded-2xl bg-muted/40 p-5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            stats.latest.status === "published"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {stats.latest.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Updated {formatRelativeDate(stats.latest.updatedAt)}
                        </span>
                      </div>
                      <p className="text-lg font-semibold">{stats.latest.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {createExcerpt(stats.latest.excerpt || stats.latest.content)}
                      </p>
                    </div>
                    <Button asChild className="w-full">
                      <Link
                        to="/project/$projectId/blog/$postId"
                        params={{ projectId, postId: stats.latest.id }}
                      >
                        Edit latest post
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
                    No posts yet. Create the first one from this page.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </div>

      <CreateBlogPostDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        projectId={projectId}
      />
    </SiteWrapper>
  );
}

function MetricPill({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "light";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border px-4 py-3",
        tone === "light"
          ? "border-white/10 bg-white/6"
          : "border-border bg-background",
      )}
    >
      <p
        className={cn(
          "text-xs uppercase tracking-[0.2em]",
          tone === "light" ? "text-slate-300" : "text-muted-foreground",
        )}
      >
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function CompactStat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-muted/35 p-4">
      <div className="rounded-xl border bg-background p-3">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xl font-semibold">{value}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}

function BlogPostCard({
  projectId,
  post,
  featured,
  onEdit,
}: {
  projectId: string;
  post: BlogPost;
  featured: boolean;
  onEdit: () => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const deletePost = useMutation(
    orpc.blog.delete.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: orpc.blog.getAll.key({ input: { projectId } }),
        });
        toast.success("Blog post deleted");
        setIsDeleting(false);
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  return (
    <Card
      className={cn(
        "overflow-hidden border transition hover:-translate-y-0.5 hover:shadow-md",
        featured ? "bg-gradient-to-br from-orange-50 via-background to-slate-50" : "",
      )}
    >
      <CardHeader className="gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge variant={post.status === "published" ? "default" : "secondary"}>
              {post.status}
            </Badge>
            <span className="text-xs text-muted-foreground">/{post.slug}</span>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="-mr-2 h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <PenSquare className="mr-2 h-4 w-4" />
                Edit post
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => setIsDeleting(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="space-y-2">
          <CardTitle className="text-xl leading-tight">{post.title}</CardTitle>
          <CardDescription>
            {createExcerpt(post.excerpt || post.content)}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <MetricPill
            label="Read time"
            value={`${estimateReadingMinutes(post.content)} min`}
          />
          <MetricPill
            label="Updated"
            value={formatRelativeDate(post.updatedAt)}
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarClock className="h-4 w-4" />
          Created {new Date(post.createdAt).toLocaleDateString()}
        </div>
      </CardContent>
      <CardFooter className="justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Eye className="h-4 w-4" />
          Text-only editor with future rich text UI shell
        </div>
        <Button size="sm" onClick={onEdit}>
          Edit
        </Button>
      </CardFooter>

      <Dialog open={isDeleting} onOpenChange={setIsDeleting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete blog post</DialogTitle>
            <DialogDescription>
              This removes <span className="font-medium text-foreground">{post.title}</span>.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsDeleting(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deletePost.mutate({ id: post.id })}
              disabled={deletePost.isPending}
            >
              {deletePost.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function CreateBlogPostDialog({
  open,
  onOpenChange,
  projectId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
}) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");

  const createPost = useMutation(
    orpc.blog.create.mutationOptions({
      onSuccess: (post) => {
        queryClient.invalidateQueries({
          queryKey: orpc.blog.getAll.key({ input: { projectId } }),
        });
        toast.success("Blog post created");
        setTitle("");
        setSlug("");
        onOpenChange(false);
        navigate({
          to: "/project/$projectId/blog/$postId",
          params: { projectId, postId: post.id },
        });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  const handleTitleChange = (value: string) => {
    const nextAutoSlug = slugifyBlogTitle(title);
    const isAutoSlug = !slug || slug === nextAutoSlug;

    setTitle(value);

    if (isAutoSlug) {
      setSlug(slugifyBlogTitle(value));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createPost.mutate({
      projectId,
      title: title.trim(),
      slug: slug.trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create blog post</DialogTitle>
          <DialogDescription>
            Start with the essentials. You can shape the content in the editor.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="blog-title">Title</Label>
            <Input
              id="blog-title"
              value={title}
              onChange={(event) => handleTitleChange(event.target.value)}
              placeholder="Spring menu updates"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="blog-slug">Slug</Label>
            <Input
              id="blog-slug"
              value={slug}
              onChange={(event) => setSlug(slugifyBlogTitle(event.target.value))}
              placeholder="spring-menu-updates"
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createPost.isPending || !title.trim() || !slug.trim()}>
              {createPost.isPending ? "Creating..." : "Create post"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
