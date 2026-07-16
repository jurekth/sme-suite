import { useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import {
  FileText,
  Plus,
  MoreHorizontal,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { BLOG_POST_TITLE_MAX_LENGTH } from "@sme-suite/domain/blog-post";
import { toast } from "@/components/ui/toast";
import { Trans, useLingui } from "@lingui/react/macro";

import Loader from "@/components/loader";
import { SiteWrapper } from "@/components/site-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useProjectBlogPosts } from "@f/blog/hooks/use-blog";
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
  const { t } = useLingui();
  const navigate = useNavigate();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: posts, isLoading, error } = useProjectBlogPosts(projectId);

  if (isLoading) {
    return (
      <SiteWrapper title={t`Blog`}>
        <div className="flex h-[80vh] items-center justify-center">
          <Loader message={t`Loading blog posts...`} />
        </div>
      </SiteWrapper>
    );
  }

  if (error) {
    return (
      <SiteWrapper title={t`Blog`}>
        <div className="flex h-[80vh] items-center justify-center p-6 text-destructive">
          <Trans>Error loading blog posts.</Trans>
        </div>
      </SiteWrapper>
    );
  }

  return (
    <SiteWrapper title={t`Blog`}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">

        {/* Header Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight"><Trans>Blog Overview</Trans></h2>
            <p className="text-muted-foreground">
              <Trans>Manage your posts, drafts, and editorial cadence.</Trans>
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setIsCreateOpen(true)} className="h-9">
              <Plus className="mr-2 h-4 w-4" />
              <Trans>New Post</Trans>
            </Button>
          </div>
        </div>


        {/* Main Content Grid */}
        <div className="">


          {posts && posts.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead><Trans>Title</Trans></TableHead>
                  <TableHead><Trans>Status</Trans></TableHead>
                  <TableHead><Trans>Read Time</Trans></TableHead>
                  <TableHead><Trans>Last Updated</Trans></TableHead>
                  <TableHead className="text-right"><Trans>Actions</Trans></TableHead>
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
              <h3 className="font-semibold text-lg"><Trans>No posts yet</Trans></h3>
              <p className="text-muted-foreground text-sm max-w-sm mt-1 mb-4">
                <Trans>Create your first blog post to start building your audience and improving your SEO.</Trans>
              </p>
              <Button onClick={() => setIsCreateOpen(true)} size="sm">
                <Plus className="mr-2 h-4 w-4" />
                <Trans>New Post</Trans>
              </Button>
            </div>
          )}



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
  const { t } = useLingui();
  const [isDeleting, setIsDeleting] = useState(false);

  const deletePost = useMutation(
    orpc.blog.delete.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: orpc.blog.getAll.key({ input: { projectId } }),
        });
        toast.success(t`Blog post deleted`);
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
          {t`${estimateReadingMinutes(post.content)} min`}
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
                <Trans>Edit</Trans>
              </DropdownMenuItem>
              {post.status === 'published' && (
                <DropdownMenuItem disabled>
                  <Trans>View Live</Trans>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => setIsDeleting(true)}
              >
                <Trans>Delete</Trans>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>

      <Dialog open={isDeleting} onOpenChange={setIsDeleting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle><Trans>Delete blog post</Trans></DialogTitle>
            <DialogDescription>
              <Trans>Are you sure you want to delete <span className="font-medium text-foreground">{post.title}</span>? This action cannot be undone.</Trans>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsDeleting(false)}>
              <Trans>Cancel</Trans>
            </Button>
            <Button
              variant="destructive"
              onClick={() => deletePost.mutate({ projectId, id: post.id })}
              disabled={deletePost.isPending}
            >
              {deletePost.isPending ? <Trans>Deleting...</Trans> : <Trans>Delete</Trans>}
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
  const { t } = useLingui();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");

  const createPost = useMutation(
    orpc.blog.create.mutationOptions({
      onSuccess: (post) => {
        queryClient.invalidateQueries({
          queryKey: orpc.blog.getAll.key({ input: { projectId } }),
        });
        toast.success(t`Blog post created`);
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
          <DialogTitle><Trans>Create blog post</Trans></DialogTitle>
          <DialogDescription>
            <Trans>Start with the essentials. You can shape the content in the editor.</Trans>
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="blog-title"><Trans>Title</Trans></Label>
            <Input
              id="blog-title"
              value={title}
              onChange={(event) => handleTitleChange(event.target.value)}
              maxLength={BLOG_POST_TITLE_MAX_LENGTH}
              placeholder={t`e.g. Spring Menu Updates`}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="blog-slug"><Trans>Slug</Trans></Label>
            <Input
              id="blog-slug"
              value={slug}
              onChange={(event) => setSlug(slugifyBlogTitle(event.target.value))}
              placeholder={t`e.g. spring-menu-updates`}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              <Trans>Cancel</Trans>
            </Button>
            <Button type="submit" disabled={createPost.isPending || !title.trim() || !slug.trim()}>
              {createPost.isPending ? <Trans>Creating...</Trans> : <Trans>Create post</Trans>}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
