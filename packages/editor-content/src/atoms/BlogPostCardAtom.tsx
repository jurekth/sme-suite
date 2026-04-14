import { cn } from '../utils/cn';
import { BlogPostMetaAtom } from './BlogPostMetaAtom';

export interface BlogPostCardAtomProps {
  title: string;
  excerpt?: string;
  category?: string;
  date?: string;
  readTime?: string;
  author?: string;
  href?: string;
  src?: string;
  alt?: string;
  className?: string;
}

export const BlogPostCardAtom: React.FC<BlogPostCardAtomProps> = ({
  title,
  excerpt,
  category,
  date,
  readTime,
  author,
  href,
  src,
  alt = '',
  className,
}) => {
  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-[calc(var(--radius-theme)*2)]',
        'border border-theme-border/60 bg-theme-background text-theme-foreground',
        'transition-transform duration-200 hover:-translate-y-0.5',
        className
      )}
      data-atom="blog-post-card"
    >
      {src ? (
        <div className="aspect-[16/10] overflow-hidden border-b border-theme-border/60 bg-theme-muted/20">
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-4 p-5">
        <BlogPostMetaAtom
          category={category}
          date={date}
          readTime={readTime}
          author={author}
        />

        <div className="space-y-2">
          <h3
            className="text-xl font-medium leading-tight tracking-tight"
            style={{ fontFamily: 'var(--font-theme-heading)' }}
          >
            {title}
          </h3>
          {excerpt ? (
            <p
              className="text-sm leading-6 text-theme-muted-foreground"
              style={{ fontFamily: 'var(--font-theme-body)' }}
            >
              {excerpt}
            </p>
          ) : null}
        </div>

        {href ? (
          <div
            className="mt-auto text-sm font-medium text-theme-primary"
            style={{ fontFamily: 'var(--font-theme-body)' }}
          >
            Read article
          </div>
        ) : null}
      </div>
    </article>
  );
};

export default BlogPostCardAtom;
