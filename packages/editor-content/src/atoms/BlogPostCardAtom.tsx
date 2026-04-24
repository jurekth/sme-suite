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
        'group flex h-full flex-col overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_1px_1px_rgba(15,23,42,0.05),0_24px_56px_rgba(15,23,42,0.1)] transition-transform duration-200 hover:-translate-y-1',
        className
      )}
      data-atom="blog-post-card"
    >
      {src ? (
        <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
          <div className="absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-neutral-950/30 to-transparent" />
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-sm font-medium text-neutral-400">
          Article image
        </div>
      )}

      <div className="flex flex-1 flex-col gap-5 p-6">
        <BlogPostMetaAtom
          category={category}
          date={date}
          readTime={readTime}
          author={author}
        />

        <div className="space-y-3">
          <h3 className="text-2xl font-semibold leading-tight tracking-tight text-neutral-950">
            {title}
          </h3>
          {excerpt ? (
            <p className="text-sm leading-6 text-neutral-600">
              {excerpt}
            </p>
          ) : null}
        </div>

        {href ? (
          <div className="mt-auto">
            <a
              href={href}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-950 transition-colors hover:text-indigo-600"
            >
              Read article
              <span aria-hidden="true">→</span>
            </a>
          </div>
        ) : null}
      </div>
    </article>
  );
};

export default BlogPostCardAtom;
