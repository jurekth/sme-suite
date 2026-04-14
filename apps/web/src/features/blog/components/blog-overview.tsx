import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  FileText,
  Plus,
  PenSquare,
  Trash2,
  ExternalLink,
  BookOpenText,
  Clock,
  Rocket,
  MoreHorizontal,
  ArrowRight
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { SiteWrapper } from "@/components/site-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { queryClient, orpc } from "@/utils/orpc";
import {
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
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: posts, isLoading, error } = useQuery(
    orpc.blog.getAll.queryOptions({
      input: { projectId },
    }),
  );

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

  if (isLoading) {
    return (
      <SiteWrapper title="Blog">
        <div className="flex h-[80vh] items-center justify-center p-6 text-muted-foreground">
          Loading blog posts...
        </div>
      </SiteWrapper>
    );
  }

  if (error) {
    return (
      <SiteWrapper title="Blog">
        <div className="flex h-[80vh] items-center justify-center p-6 text-destructive">
          Error loading blog posts.
        </div>
      </SiteWrapper>
    );
  }

  return (
    <SiteWrapper title="Blog">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6 animate-in fade-in duration-500">
        
        {/* Header Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Blog Overview</h2>
            <p className="text-muted-foreground">
              Manage your posts, drafts, and editorial cadence.
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setIsCreateOpen(true)} className="h-9">
              <Plus className="mr-2 h-4 w-4" />
              New Post
            </Button>
          </div>
        </div>

        {/* KPI Stats Row */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Across all statuses
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Published</CardTitle>
              <Rocket className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.published}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Live on your site
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Drafts</CardTitle>
              <PenSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.drafts}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Works in progress
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Words</CardTitle>
              <BookOpenText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalWords.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Written content
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          
          {/* Posts Table */}
          <Card className="col-span-4 lg:col-span-5">
            <CardHeader>
              <CardTitle>All Posts</CardTitle>
              <CardDescription>
                A list of all your published articles and drafts.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {posts && posts.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Read Time</TableHead>
                      <TableHead>Last Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {posts.map((post) => (
                      <BlogPostRow 
                        key={post.id} 
                        post={post} 
                        projectId={projectId}
                        onEdit={() => {
                          navigate({
                            to: "/project/$projectId/blog/$postId",
                            params: { projectId, postId: post.id },
                          });
                        }}
                      />
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-center border rounded-md border-dashed bg-muted/20">
                  <div className="rounded-full bg-muted p-3 mb-3">
                    <FileText className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold text-lg">No posts yet</h3>
                  <p className="text-muted-foreground text-sm max-w-sm mt-1 mb-4">
                    Create your first blog post to start building your audience and improving your SEO.
                  </p>
                  <Button onClick={() => setIsCreateOpen(true)} size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    New Post
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="col-span-4 md:col-span-2 lg:col-span-2 border-dashed bg-muted/20">
             <CardHeader>
                <CardTitle>Latest Activity</CardTitle>
             </CardHeader>
             <CardContent className="grid gap-4">
                {stats.latest ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Last edited {formatRelativeDate(stats.latest.updatedAt)}
                    </div>
                    <div className="rounded-md bg-background border p-4 shadow-sm">
                      <p className="font-medium line-clamp-1">{stats.latest.title}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <Badge variant={stats.latest.status === "published" ? "default" : "secondary"} className="text-xs font-normal">
                          {stats.latest.status}
                        </Badge>
                        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => {
                          navigate({
                            to: "/project/$projectId/blog/$postId",
                            params: { projectId, postId: stats.latest!.id },
                          });
                        }}>
                          Continue <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No recent activity.</p>
                )}
                
                <div className="h-px bg-border my-2" />
                
                <Button variant="outline" className="justify-start h-10 w-full" onClick={() => setIsCreateOpen(true)}>
                    <Plus className="mr-2 h-4 w-4 bg-primary text-primary-foreground rounded-full p-0.5" />
                    Start new draft
                </Button>
             </CardContent>
           </Card>
        </div>
      </div>

      <CreateBlogPostDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        projectId={projectId}
      />
    </SiteWrapper>
  );
}

function BlogPostRow({
  projectId,
  post,
  onEdit,
}: {
  projectId: string;
  post: BlogPost;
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
    <>
      <TableRow>
        <TableCell className="font-medium">
          <div className="flex flex-col">
            <span>{post.title}</span>
            <span className="text-xs text-muted-foreground font-normal">/{post.slug}</span>
          </div>
        </TableCell>
        <TableCell>
          <Badge variant={post.status === "published" ? "default" : "secondary"} className="font-normal">
            {post.status}
          </Badge>
        </TableCell>
        <TableCell className="text-muted-foreground text-sm">
          {estimateReadingMinutes(post.content)} min
        </TableCell>
        <TableCell className="text-muted-foreground text-sm">
          {formatRelativeDate(post.updatedAt)}
        </TableCell>
        <TableCell className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <PenSquare className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              {post.status === 'published' && (
                <DropdownMenuItem disabled>
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Live
                </DropdownMenuItem>
              )}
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
        </TableCell>
      </TableRow>

      <Dialog open={isDeleting} onOpenChange={setIsDeleting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete blog post</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <span className="font-medium text-foreground">{post.title}</span>? This action cannot be undone.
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
    </>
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
              placeholder="e.g. Spring Menu Updates"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="blog-slug">Slug</Label>
            <Input
              id="blog-slug"
              value={slug}
              onChange={(event) => setSlug(slugifyBlogTitle(event.target.value))}
              placeholder="e.g. spring-menu-updates"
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
