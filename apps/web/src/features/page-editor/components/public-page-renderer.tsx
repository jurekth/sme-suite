import React from "react";
import { useQuery } from "@tanstack/react-query";

import { useMediaUrl } from "@f/media/hooks/use-media";
import {
  ATOM_REGISTRY,
  CardsAtom,
  GalleryAtom,
  ImageAtom,
  TestimonialsAtom,
  VideoAtom,
  getSlotPropName,
  getSlotDefinitions,
  getRegistryEntry,
  isAtomNode,
  isSectionNode,
  normalizeCardsAtomProps,
  normalizeGalleryAtomProps,
  normalizeTestimonialsAtomProps,
  type AtomNode,
  type BuilderNode,
  type CardsAtomProps,
  type GalleryAtomProps,
  type ImageAtomProps,
  type RepeatableFields,
  type RepeatableImageField,
  type RepeatableImageValue,
  type RepeatableItem,
  type RepeatableRenderField,
  type SectionNode,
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

export interface PublicBuilderDocument {
  rootOrder: string[];
  nodes: Record<string, BuilderNode>;
}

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

interface PublicRendererNodeProps {
  projectId: ProjectId | string;
  nodeId: string;
  nodes: Record<string, BuilderNode>;
}

interface PublicAtomRendererProps {
  projectId: ProjectId | string;
  node: AtomNode;
}

interface PublicSlotRendererProps {
  projectId: ProjectId | string;
  nodeIds: string[];
  nodes: Record<string, BuilderNode>;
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

const GalleryWithPresignedUrls: React.FC<{
  projectId: ProjectId | string;
  props: GalleryAtomProps;
}> = ({ projectId, props }) => {
  const gallery = normalizeGalleryAtomProps(props);

  return (
    <GalleryAtom
      {...props}
      fields={gallery.fields}
      items={gallery.items as RepeatableItem<typeof gallery.fields>[]}
      renderField={createPublicRepeatableFieldRenderer(projectId)}
    />
  );
};

const PublicAtomRenderer: React.FC<PublicAtomRendererProps> = ({
  projectId,
  node,
}) => {
  if (node.atomType === "image") {
    return (
      <ImageWithPresignedUrl
        projectId={projectId}
        {...(node.props as ImageAtomProps)}
      />
    );
  }

  if (node.atomType === "video") {
    return (
      <VideoWithPresignedUrl
        projectId={projectId}
        {...(node.props as VideoAtomProps)}
      />
    );
  }

  if (node.atomType === "cards") {
    return (
      <CardsWithPresignedUrls
        projectId={projectId}
        props={node.props as CardsAtomProps}
      />
    );
  }

  if (node.atomType === "testimonials") {
    return (
      <TestimonialsWithPresignedUrls
        projectId={projectId}
        props={node.props as TestimonialsAtomProps}
      />
    );
  }

  if (node.atomType === "gallery") {
    return (
      <GalleryWithPresignedUrls
        projectId={projectId}
        props={node.props as GalleryAtomProps}
      />
    );
  }

  const AtomComponent = ATOM_REGISTRY[node.atomType];

  if (!AtomComponent) {
    return null;
  }

  return React.createElement(
    AtomComponent as React.ComponentType<Record<string, unknown>>,
    node.props as Record<string, unknown>,
  );
};

const PublicSlotRenderer: React.FC<PublicSlotRendererProps> = ({
  projectId,
  nodeIds,
  nodes,
}) => {
  if (nodeIds.length === 0) {
    return <></>;
  }

  return (
    <>
      {nodeIds.map((nodeId) => (
        <PublicRendererNode
          key={nodeId}
          projectId={projectId}
          nodeId={nodeId}
          nodes={nodes}
        />
      ))}
    </>
  );
};

const PublicSectionRenderer: React.FC<{
  projectId: ProjectId | string;
  node: SectionNode;
  nodes: Record<string, BuilderNode>;
}> = ({ projectId, node, nodes }) => {
  const entry = getRegistryEntry(node.variantId);
  const formId = node.variantId === "contact-form"
    ? (node.props as Record<string, unknown>).formId
    : null;
  const shouldResolveForm = Boolean(typeof formId === "string" && formId.length > 0);
  const formQuery = useQuery({
    ...orpc.form.getOne.queryOptions({
      input: {
        projectId: projectId as ProjectId,
        id: (typeof formId === "string" ? formId : "00000000-0000-0000-0000-000000000000") as FormId,
      },
    }),
    enabled: shouldResolveForm,
  });

  if (!entry) {
    return null;
  }

  const SectionComponent = entry.component;
  const slotDefinitions = getSlotDefinitions(node.variantId);
  const slotNames = slotDefinitions.length > 0
    ? slotDefinitions.map((slot) => slot.name)
    : Object.keys(node.slots);

  const slotProps = Object.fromEntries(
    slotNames.map((slotName) => [
      getSlotPropName(slotName),
      (
        <PublicSlotRenderer
          key={slotName}
          projectId={projectId}
          nodeIds={node.slots[slotName] ?? []}
          nodes={nodes}
        />
      ),
    ]),
  );

  return (
    <SectionComponent
      {...slotProps}
      {...(
        node.variantId === "contact-form" && formQuery.data
          ? {
            ...(node.props as Record<string, unknown>),
            formSchema: formQuery.data.schema,
            formSettings: formQuery.data.settings,
          }
          : node.props
      )}
    />
  );
};

const PublicRendererNode: React.FC<PublicRendererNodeProps> = ({
  projectId,
  nodeId,
  nodes,
}) => {
  const node = nodes[nodeId];

  if (!node) {
    return null;
  }

  if (isSectionNode(node)) {
    return <PublicSectionRenderer projectId={projectId} node={node} nodes={nodes} />;
  }

  if (isAtomNode(node)) {
    return <PublicAtomRenderer projectId={projectId} node={node} />;
  }

  return null;
};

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
}) => {
  if (!document || document.rootOrder.length === 0) {
    return null;
  }

  return (
    <>
      {document.rootOrder.map((nodeId) => (
        <PublicRendererNode
          key={nodeId}
          projectId={projectId}
          nodeId={nodeId}
          nodes={document.nodes}
        />
      ))}
    </>
  );
};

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
        {rootOrder.map((nodeId) => (
          <PublicRendererNode
            key={nodeId}
            projectId={projectId}
            nodeId={nodeId}
            nodes={nodes}
          />
        ))}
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
