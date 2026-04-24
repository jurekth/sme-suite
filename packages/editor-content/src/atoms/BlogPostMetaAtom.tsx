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
      className={cn('flex flex-wrap items-center gap-2', className)}
      data-atom="blog-post-meta"
    >
      {items.map((item, index) => (
        <span
          key={`${item}-${index}`}
          className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-600"
        >
          {item}
        </span>
      ))}
    </div>
  );
};

export default BlogPostMetaAtom;
