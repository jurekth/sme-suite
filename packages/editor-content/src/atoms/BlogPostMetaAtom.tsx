import { cn } from '../utils/cn';

export interface BlogPostMetaAtomProps {
  category?: string;
  date?: string;
  readTime?: string;
  author?: string;
  className?: string;
}

export const BlogPostMetaAtom: React.FC<BlogPostMetaAtomProps> = ({
  category,
  date,
  readTime,
  author,
  className,
}) => {
  const items = [category, date, readTime, author].filter(Boolean) as string[];

  if (items.length === 0) return null;

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-2 gap-y-1 text-xs',
        'text-theme-muted-foreground',
        className
      )}
      data-atom="blog-post-meta"
    >
      {items.map((item, index) => (
        <span key={`${item}-${index}`} className="inline-flex items-center gap-2">
          {index > 0 ? <span className="h-1 w-1 rounded-full bg-theme-border" /> : null}
          <span>{item}</span>
        </span>
      ))}
    </div>
  );
};

export default BlogPostMetaAtom;
