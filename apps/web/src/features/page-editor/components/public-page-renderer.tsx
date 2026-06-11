import React from "react";
import { useQuery } from "@tanstack/react-query";

import { useMediaUrl } from "@f/media/hooks/use-media";
import {
  CardsAtom,
  ImageAtom,
  TestimonialsAtom,
  VideoAtom,
  PageNodeTree,
  definePageRenderAdapter,
  getSectionImageObjectPosition,
  normalizeCardsAtomProps,
  normalizeTestimonialsAtomProps,
  type AtomRenderComponent,
  type BuilderNode,
  type CardsAtomProps,
  type ImageAtomProps,
  type PageRenderDocument,
  type RepeatableFields,
  type RepeatableImageField,
  type RepeatableImageValue,
  type RepeatableItem,
  type RepeatableRenderField,
  type SectionFieldAdapter,
  type SectionImageArrayFieldRenderArgs,
  type SectionRenderComponent,
  type TestimonialsAtomProps,
  type VideoAtomProps,
} from "@sme-suite/editor-content";
import {
  generateBrandingThemeVariables,
  type Branding,
} from "@sme-suite/domain/branding";
import type { ProjectId } from "@sme-suite/domain";
import type { FormId } from "@sme-suite/domain";

import { cn } from "@/lib/utils";
import { orpc } from "@/utils/orpc";

interface PublicPageRendererProps {
  projectId: ProjectId | string;
  rootOrder: string[];
  nodes: Record<string, BuilderNode>;
  branding: Branding;
  className?: string;
}

export interface PublicBuilderDocument extends PageRenderDocument {}

interface PublicThemeRootProps {
  branding: Branding;
  className?: string;
  children: React.ReactNode;
}

interface PublicNodeTreeProps {
  projectId: ProjectId | string;
  document: PublicBuilderDocument | null | undefined;
}

interface PublicSiteRendererProps {
  projectId: ProjectId | string;
  branding: Branding;
  page: PublicBuilderDocument;
  header?: PublicBuilderDocument | null;
  footer?: PublicBuilderDocument | null;
  className?: string;
}

interface PublicRenderContext {
  projectId: ProjectId | string;
}

interface ImageWithPresignedUrlProps extends ImageAtomProps {
  projectId: ProjectId | string;
}

const ImageWithPresignedUrl: React.FC<ImageWithPresignedUrlProps> = ({
  projectId,
  mediaId,
  mediaUrl,
  ...rest
}) => {
  const { data: urlData } = useMediaUrl({
    projectId,
    mediaId,
    options: { width: 1920, resizeType: "fit" },
  });

  return (
    <ImageAtom
      mediaId={mediaId}
      mediaUrl={urlData?.url ?? mediaUrl}
      {...rest}
    />
  );
};

interface VideoWithPresignedUrlProps extends VideoAtomProps {
  projectId: ProjectId | string;
}

const VideoWithPresignedUrl: React.FC<VideoWithPresignedUrlProps> = ({
  projectId,
  mediaId,
  mediaUrl,
  posterMediaId,
  posterUrl,
  ...rest
}) => {
  const { data: mediaUrlData } = useMediaUrl({
    projectId,
    mediaId,
  });
  const { data: posterUrlData } = useMediaUrl({
    projectId,
    mediaId: posterMediaId,
  });

  return (
    <VideoAtom
      mediaId={mediaId}
      mediaUrl={mediaUrlData?.url ?? mediaUrl}
      posterMediaId={posterMediaId}
      posterUrl={posterUrlData?.url ?? posterUrl}
      {...rest}
    />
  );
};

function createPublicRepeatableFieldRenderer<TFields extends RepeatableFields>(
  projectId: ProjectId | string,
): RepeatableRenderField<TFields> {
  return ({ field, value }) => {
    if (field.atomType !== "image") {
      return undefined;
    }

    const imageField = field as RepeatableImageField;
    const imageValue = value as RepeatableImageValue | undefined;

    return (
      <ImageWithPresignedUrl
        projectId={projectId}
        {...imageField.sharedProps}
        mediaId={imageValue?.mediaId}
        mediaUrl={imageValue?.mediaUrl}
        alt={imageValue?.alt ?? ""}
        caption={imageValue?.caption}
      />
    );
  };
}

const CardsWithPresignedUrls: React.FC<{
  projectId: ProjectId | string;
  props: CardsAtomProps;
}> = ({ projectId, props }) => {
  const cards = normalizeCardsAtomProps(props);

  return (
    <CardsAtom
      {...props}
      fields={cards.fields}
      items={cards.items as RepeatableItem<typeof cards.fields>[]}
      renderField={createPublicRepeatableFieldRenderer(projectId)}
    />
  );
};

const TestimonialsWithPresignedUrls: React.FC<{
  projectId: ProjectId | string;
  props: TestimonialsAtomProps;
}> = ({ projectId, props }) => {
  const testimonials = normalizeTestimonialsAtomProps(props);

  return (
    <TestimonialsAtom
      {...props}
      fields={testimonials.fields}
      items={testimonials.items as RepeatableItem<typeof testimonials.fields>[]}
      renderField={createPublicRepeatableFieldRenderer(projectId)}
    />
  );
};

const PublicImageAtomRenderer: AtomRenderComponent<"image", PublicRenderContext> = ({
  node,
  context,
}) => (
  <ImageWithPresignedUrl
    projectId={context.projectId}
    {...node.props}
  />
);

const PublicVideoAtomRenderer: AtomRenderComponent<"video", PublicRenderContext> = ({
  node,
  context,
}) => (
  <VideoWithPresignedUrl
    projectId={context.projectId}
    {...node.props}
  />
);

const PublicCardsAtomRenderer: AtomRenderComponent<"cards", PublicRenderContext> = ({
  node,
  context,
}) => (
  <CardsWithPresignedUrls
    projectId={context.projectId}
    props={node.props}
  />
);

const PublicTestimonialsAtomRenderer: AtomRenderComponent<"testimonials", PublicRenderContext> = ({
  node,
  context,
}) => (
  <TestimonialsWithPresignedUrls
    projectId={context.projectId}
    props={node.props}
  />
);

const PublicContactFormSectionRenderer: SectionRenderComponent<"contact-form", PublicRenderContext> = ({
  node,
  context,
  renderDefault,
}) => {
  const formId = node.props.formId;
  const shouldResolveForm = Boolean(typeof formId === "string" && formId.length > 0);
  const formQuery = useQuery({
    ...orpc.form.getOne.queryOptions({
      input: {
        projectId: context.projectId as ProjectId,
        id: (typeof formId === "string" ? formId : "00000000-0000-0000-0000-000000000000") as FormId,
      },
    }),
    enabled: shouldResolveForm,
  });

  return (
    <>
      {renderDefault(
        formQuery.data
          ? {
            formSchema: formQuery.data.schema,
            formSettings: formQuery.data.settings,
          }
          : undefined,
      )}
    </>
  );
};

const publicFieldAdapter = {
  image: ({ context, value, imageProps }) => (
    <ImageWithPresignedUrl
      projectId={context.projectId}
      {...imageProps}
      mediaId={value?.mediaId}
      mediaUrl={value?.mediaUrl}
      alt={value?.alt ?? ""}
      caption={value?.caption}
      objectFit={value?.fit ?? imageProps.objectFit}
      objectPosition={getSectionImageObjectPosition(value?.focalPoint)}
    />
  ),
  imageArray: ({ context, items, imageProps }) => (
    <>
      {items.map((item) => (
        <ImageWithPresignedUrl
          key={item.id}
          projectId={context.projectId}
          {...imageProps}
          mediaId={item.mediaId}
          mediaUrl={item.mediaUrl}
          alt={item.alt ?? ""}
          caption={item.caption}
          objectFit={item.fit ?? imageProps.objectFit}
          objectPosition={getSectionImageObjectPosition(item.focalPoint)}
        />
      ))}
    </>
  ),
} satisfies SectionFieldAdapter<PublicRenderContext>;

const publicPageAdapter = definePageRenderAdapter<PublicRenderContext>({
  atomRenderers: {
    image: PublicImageAtomRenderer,
    video: PublicVideoAtomRenderer,
    cards: PublicCardsAtomRenderer,
    testimonials: PublicTestimonialsAtomRenderer,
  },
  sectionRenderers: {
    "contact-form": PublicContactFormSectionRenderer,
  },
  fieldAdapter: publicFieldAdapter,
});

const PublicThemeRoot: React.FC<PublicThemeRootProps> = ({
  branding,
  className,
  children,
}) => {
  return (
    <div
      className={cn(
        "min-h-screen bg-theme-background font-theme-body text-theme-foreground",
        className,
      )}
      style={{
        ...generateBrandingThemeVariables(branding),
        fontSize: "var(--text-theme-base)",
        fontFamily: "var(--font-theme-body)",
      }}
      data-public-page-root="true"
    >
      {children}
    </div>
  );
};

export const PublicNodeTree: React.FC<PublicNodeTreeProps> = ({
  projectId,
  document,
}) => (
  <PageNodeTree
    document={document}
    context={{ projectId }}
    adapter={publicPageAdapter}
  />
);

export const PublicPageRenderer: React.FC<PublicPageRendererProps> = ({
  projectId,
  rootOrder,
  nodes,
  branding,
  className,
}) => {
  return (
    <PublicThemeRoot branding={branding} className={className}>
      <main>
        <PublicNodeTree
          projectId={projectId}
          document={{ rootOrder, nodes }}
        />
      </main>
    </PublicThemeRoot>
  );
};

export const PublicSiteRenderer: React.FC<PublicSiteRendererProps> = ({
  projectId,
  branding,
  page,
  header,
  footer,
  className,
}) => {
  return (
    <PublicThemeRoot branding={branding} className={className}>
      <PublicNodeTree projectId={projectId} document={header} />
      <main>
        <PublicNodeTree projectId={projectId} document={page} />
      </main>
      <PublicNodeTree projectId={projectId} document={footer} />
    </PublicThemeRoot>
  );
};
