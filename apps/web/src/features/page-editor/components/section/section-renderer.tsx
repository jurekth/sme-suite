import React, { useEffect, useState } from 'react';
import { ChevronLeft, FileText, Image as ImageIcon, Loader, Plus, Settings2, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SidebarDialog, type SidebarDialogItem } from '@/components/sidebar-dialog';
import { cn } from '@/lib/utils';
import { orpc, queryClient } from '@/utils/orpc';
import type { FormId, ProjectId } from '@sme-suite/domain';
import { ImagePickerPopover, type MediaImage } from '@f/media/components/image-picker-popover';
import { useMediaUrl } from '@f/media/hooks/use-media';
import {
  ImageAtom,
  PageNodeTree,
  PageRenderNode,
  createAtom,
  createBlogPostPreview,
  createSection,
  definePageRenderAdapter,
  getAtomEntry,
  getSectionImageObjectPosition,
  getSlotDefinition,
  getSectionMainContentEditor,
  normalizeBlogSectionSource,
  normalizeCardsAtomProps,
  normalizeTestimonialsAtomProps,
  resolveBlogSectionPosts,
  sectionRegistry,
  type AtomType,
  type BuilderNode,
  type SectionFieldAdapter,
  type SectionImageArrayFieldRenderArgs,
  type SectionImageFit,
  type SectionImageFieldRenderArgs,
  type SectionImageValue,
  type SectionNode,
  type SectionRenderComponent,
  type SectionTextFieldRenderArgs,
  type SectionVariantId,
  type SectionWrapperProps,
  type SlotControlProps,
} from '@sme-suite/editor-content';
import { useBuilderStore } from '@f/page-editor/lib/store';
import { Trans, useLingui } from '@lingui/react/macro';

import {
  EditorAtomWrapper,
  editorAtomRenderers,
  type EditorPageRenderContext,
} from '../atom/atom-renderer';
import { createSectionCatalogItems } from '../../lib/section-catalog';
import { ButtonBarIconTextButton } from './button-bar';
import { SectionDesignEditor } from './section-design-editor';
import { SectionPropsEditor } from './section-props-editor';
import { SectionMainContentEditor } from './section-main-content-editor';
import { createSectionContentRepeatableFieldRenderer } from './section-inline-renderer';
import { InlineTextEditable } from '../inline-editing/inline-text-editable';

const COMPACT_EMPTY_SLOT_NAMES = new Set([
  'actions',
  'links',
  'utilityLinks',
]);

const isCompactEmptySlot = (slotName: string, atomTypes: readonly AtomType[]) =>
  COMPACT_EMPTY_SLOT_NAMES.has(slotName) ||
  (atomTypes.length > 0 &&
    atomTypes.every((atomType) => atomType === 'button' || atomType === 'link'));

interface SlotAddControlProps {
  section: SectionNode;
  slotName: string;
  childCount: number;
  mode: 'empty' | 'append';
  context: EditorPageRenderContext;
}

const SlotAddControl: React.FC<SlotAddControlProps> = ({
  section,
  slotName,
  childCount,
  mode,
  context,
}) => {
  const { t } = useLingui();
  const addNode = useBuilderStore((state) => state.addNode);
  const [open, setOpen] = useState(false);
  const definition = getSlotDefinition(section.variantId, slotName);
  const allowedAtomTypes = definition?.accepts ?? [];
  const isFull = definition?.maxItems !== undefined && childCount >= definition.maxItems;

  if (allowedAtomTypes.length === 0 || isFull) {
    return null;
  }

  const compact = isCompactEmptySlot(slotName, allowedAtomTypes);
  const label = definition?.label ?? slotName;

  const handleAddAtom = (atomType: AtomType, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    const atom = createAtom(atomType, {
      parentId: section.id,
      slotName,
    });

    addNode(section.id, slotName, atom, childCount);
    context.selectNode(atom.id);
    setOpen(false);
  };

  const trigger = mode === 'append' || compact ? (
    <button
      type="button"
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-dashed border-page-editor-accent/50 bg-white/90 text-page-editor-accent shadow-sm transition-colors hover:bg-page-editor-accent hover:text-white"
      aria-label={t`Add ${label}`}
      onClick={(event) => event.stopPropagation()}
    >
      <Plus className="h-4 w-4" />
    </button>
  ) : (
    <button
      type="button"
      className="flex min-h-24 w-full items-center justify-center rounded-lg border border-dashed border-page-editor-accent/45 bg-page-editor-accent/5 text-page-editor-accent transition-colors hover:border-page-editor-accent hover:bg-page-editor-accent/10"
      aria-label={t`Add ${label}`}
      onClick={(event) => event.stopPropagation()}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-page-editor-accent/20">
        <Plus className="h-5 w-5" />
      </span>
    </button>
  );

  return (
    <div
      data-slot={slotName}
      data-parent-id={section.id}
      data-empty={mode === 'empty' ? 'true' : undefined}
      data-slot-add-control={mode}
      className="absolute z-10"
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          {trigger}
        </PopoverTrigger>
        <PopoverContent
          align="center"
          sideOffset={8}
          className="z-[300] w-56 p-2"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex flex-col gap-1">
            <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
              <Trans>Add atom</Trans>
            </div>
            {allowedAtomTypes.map((atomType) => {
              const entry = getAtomEntry(atomType);

              return (
                <button
                  key={atomType}
                  type="button"
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  onClick={(event) => handleAddAtom(atomType, event)}
                >
                  <Plus className="h-4 w-4 text-muted-foreground" />
                  {entry.label}
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

const EditorEmptySlot: React.FC<SlotControlProps<EditorPageRenderContext>> = ({
  section,
  slotName,
  childCount,
  context,
}) => (
  <SlotAddControl
    section={section}
    slotName={slotName}
    childCount={childCount}
    mode="empty"
    context={context}
  />
);

const EditorAppendSlot: React.FC<SlotControlProps<EditorPageRenderContext>> = ({
  section,
  slotName,
  childCount,
  context,
}) => (
  <SlotAddControl
    section={section}
    slotName={slotName}
    childCount={childCount}
    mode="append"
    context={context}
  />
);

const EditorContactFormSectionRenderer: SectionRenderComponent<'contact-form', EditorPageRenderContext> = ({
  node,
  context,
  renderDefault,
}) => {
  const formId = node.props.formId;
  const shouldResolveContactForm = Boolean(
    context.projectId && typeof formId === 'string' && formId.length > 0,
  );
  const contactFormQuery = useQuery({
    ...orpc.form.getOne.queryOptions({
      input: {
        projectId: (context.projectId ?? '00000000-0000-0000-0000-000000000000') as ProjectId,
        id: (typeof formId === 'string' ? formId : '00000000-0000-0000-0000-000000000000') as FormId,
      },
    }),
    enabled: shouldResolveContactForm,
  });

  return (
    <>
      {renderDefault(
        contactFormQuery.data
          ? {
            formSchema: contactFormQuery.data.schema,
            formSettings: contactFormQuery.data.settings,
          }
          : undefined,
      )}
    </>
  );
};

const EditorTestimonialsGridSectionRenderer: SectionRenderComponent<'testimonials-grid', EditorPageRenderContext> = ({
  node,
  context,
  renderDefault,
}) => {
  const rawContent = (node.props as unknown as Record<string, unknown>).content;
  const content = normalizeTestimonialsAtomProps(
    (rawContent ?? { items: [] }) as Parameters<typeof normalizeTestimonialsAtomProps>[0],
  );
  const renderField = createSectionContentRepeatableFieldRenderer({
    sectionId: node.id,
    projectId: context.projectId,
    fields: content.fields,
    items: content.items,
    textFallbackAlign: content.align,
    selectNode: context.selectNode,
    updateProps: context.updateProps,
  });

  return (
    <>
      {renderDefault({
        content: { ...content, fields: content.fields, items: content.items },
        renderField,
      })}
    </>
  );
};

const EditorFeaturesCardsSectionRenderer: SectionRenderComponent<'features-cards', EditorPageRenderContext> = ({
  node,
  context,
  renderDefault,
}) => {
  const rawContent = (node.props as unknown as Record<string, unknown>).content;
  const content = normalizeCardsAtomProps(
    (rawContent ?? { items: [] }) as Parameters<typeof normalizeCardsAtomProps>[0],
  );
  const renderField = createSectionContentRepeatableFieldRenderer({
    sectionId: node.id,
    projectId: context.projectId,
    fields: content.fields,
    items: content.items,
    textFallbackAlign: content.align,
    selectNode: context.selectNode,
    updateProps: context.updateProps,
  });

  return (
    <>
      {renderDefault({
        content: { ...content, fields: content.fields, items: content.items },
        renderField,
      })}
    </>
  );
};

const EditorBlogPostsSectionRenderer: SectionRenderComponent<'blog-posts', EditorPageRenderContext> = ({
  node,
  context,
  renderDefault,
}) => {
  const projectId = context.projectId as ProjectId | undefined;
  const postsQuery = useQuery({
    ...orpc.blog.getAll.queryOptions({
      input: { projectId: (projectId ?? '00000000-0000-0000-0000-000000000000') as ProjectId },
    }),
    enabled: Boolean(projectId),
  });

  const posts = React.useMemo(() => {
    if (!postsQuery.data) return undefined;

    const publishedPreviews = postsQuery.data
      .filter((post) => post.status === 'published')
      .map(createBlogPostPreview);

    return resolveBlogSectionPosts(
      normalizeBlogSectionSource(node.props.source),
      publishedPreviews,
    );
  }, [postsQuery.data, node.props]);

  return <>{renderDefault(posts ? { posts } : undefined)}</>;
};

const EditorSectionTextField = ({
  args,
}: {
  args: SectionTextFieldRenderArgs<EditorPageRenderContext>;
}) => (
  <InlineTextEditable
    target={{
      type: 'sectionText',
      sectionId: args.sectionId,
      field: args.field,
    }}
    value={args.value}
    textProps={args.textProps}
    placeholder={args.placeholder}
    onTargetFocus={() => args.context.selectNode(args.sectionId)}
    onCommit={(value) => args.context.updateSectionContent(args.sectionId, args.field, value)}
  />
);

const EditorSectionImageField = ({
  args,
}: {
  args: SectionImageFieldRenderArgs<EditorPageRenderContext>;
}) => {
  const { t } = useLingui();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const projectId = args.context.projectId as ProjectId | undefined;
  const imageValue: SectionImageValue = {
    alt: '',
    ...(args.value ?? {}),
  };
  const fit = imageValue.fit ?? 'cover';
  const focalPoint = imageValue.focalPoint ?? { x: 0.5, y: 0.5 };
  const { data: imageUrlData } = useMediaUrl({
    projectId,
    mediaId: imageValue.mediaId,
    options: { width: 960, resizeType: 'fit' },
  });
  const imageUrl = imageUrlData?.url ?? imageValue.mediaUrl;

  const commitImagePatch = (patch: Partial<SectionImageValue>) => {
    args.context.updateSectionContent(args.sectionId, args.field, {
      ...imageValue,
      ...patch,
      alt: patch.alt ?? imageValue.alt ?? '',
    });
  };

  const handleSelectImage = (image: MediaImage) => {
    commitImagePatch({
      mediaId: image.id,
      mediaUrl: undefined,
      alt: imageValue.alt || image.originalFilename,
    });
    setPickerOpen(false);
  };

  const computeFocalPoint = (event: React.PointerEvent<HTMLButtonElement> | React.PointerEvent<HTMLDivElement>) => {
    if (fit !== 'cover') return null;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));

    return { x, y };
  };

  const focalPointDragRef = React.useRef(false);

  const handleFocalPointPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (fit !== 'cover') return;
    event.preventDefault();
    (event.target as HTMLElement).setPointerCapture(event.pointerId);

    const point = computeFocalPoint(event);
    if (point) commitImagePatch({ focalPoint: point });
    focalPointDragRef.current = true;
  };

  const handleFocalPointPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!focalPointDragRef.current || fit !== 'cover') return;

    const point = computeFocalPoint(event);
    if (point) commitImagePatch({ focalPoint: point });
  };

  const handleFocalPointPointerUp = () => {
    focalPointDragRef.current = false;
  };

  return (
    <>
      <Popover open={optionsOpen} onOpenChange={setOptionsOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="group relative block w-full rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-page-editor-accent"
            onClick={(event) => {
              event.stopPropagation();
              args.context.selectNode(args.sectionId);
            }}
          >
            <ImageAtom
              {...args.imageProps}
              mediaId={imageValue.mediaId}
              mediaUrl={imageUrl}
              alt={imageValue.alt}
              caption={imageValue.caption}
              objectFit={fit}
              objectPosition={getSectionImageObjectPosition(imageValue.focalPoint)}
            />
            <span className="pointer-events-none absolute bottom-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-neutral-950 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
              <ImageIcon className="h-4 w-4" />
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="center"
          sideOffset={10}
          className="z-[300] w-80 space-y-4 rounded-2xl p-3"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
            aria-label={t`Choose image`}
            onClick={(event) => {
              event.stopPropagation();
              if (projectId) {
                setPickerOpen(true);
              }
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={imageValue.alt}
                className="h-full w-full"
                style={{
                  objectFit: fit,
                  objectPosition: getSectionImageObjectPosition(imageValue.focalPoint),
                }}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-neutral-500">
                <ImageIcon className="h-6 w-6" />
                <span className="text-xs"><Trans>No image selected</Trans></span>
              </div>
            )}
            <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15" />
          </button>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">{t`Fit`}</Label>
              <Select
                value={fit}
                onValueChange={(value) => commitImagePatch({ fit: value as SectionImageFit })}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cover" className="text-xs"><Trans>Fill</Trans></SelectItem>
                  <SelectItem value="contain" className="text-xs"><Trans>Fit</Trans></SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">{t`Focus`}</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 w-full text-xs"
                disabled={fit !== 'cover'}
                onClick={() => commitImagePatch({ focalPoint: { x: 0.5, y: 0.5 } })}
              >
                <Trans>Center</Trans>
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">{t`Focal point`}</Label>
            <button
              type="button"
              className={cn(
                'relative aspect-[4/3] w-full cursor-crosshair overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100',
                fit !== 'cover' && 'cursor-not-allowed opacity-60',
              )}
              aria-label={t`Set focal point`}
              disabled={fit !== 'cover'}
              onPointerDown={handleFocalPointPointerDown}
              onPointerMove={handleFocalPointPointerMove}
              onPointerUp={handleFocalPointPointerUp}
              onPointerCancel={handleFocalPointPointerUp}
            >
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt=""
                  className="h-full w-full object-cover"
                  style={{ objectPosition: getSectionImageObjectPosition(imageValue.focalPoint) }}
                />
              ) : null}
              <span className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.28)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.28)_1px,transparent_1px)] bg-[size:33.333%_33.333%]" />
              <span
                className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-page-editor-accent shadow"
                style={{
                  left: `${focalPoint.x * 100}%`,
                  top: `${focalPoint.y * 100}%`,
                }}
              />
            </button>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">{t`Alt text`}</Label>
              <Input
                className="h-8 text-xs"
                value={imageValue.alt}
                onChange={(event) => commitImagePatch({ alt: event.target.value })}
                placeholder={t`Describe the image`}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">{t`Caption`}</Label>
              <Input
                className="h-8 text-xs"
                value={imageValue.caption ?? ''}
                onChange={(event) => commitImagePatch({ caption: event.target.value || undefined })}
                placeholder={t`Optional caption`}
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>
      {projectId ? (
        <ImagePickerPopover
          projectId={projectId}
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          onSelect={handleSelectImage}
          selectedId={imageValue.mediaId as never}
        />
      ) : null}
    </>
  );
};

const EditorSectionImageArrayField = ({
  args,
}: {
  args: SectionImageArrayFieldRenderArgs<EditorPageRenderContext>;
}) => {
  const removeSectionContentImage = useBuilderStore((state) => state.removeSectionContentImage);
  const basePath = typeof args.field === 'string' ? [args.field] : [...args.field];

  return (
    <>
      {args.items.map((item) => (
        <div key={item.id} className="group/image-item relative">
          <EditorSectionImageField
            args={{
              sectionId: args.sectionId,
              variantId: args.variantId,
              context: args.context,
              field: [...basePath, item.id],
              value: item,
              imageProps: args.imageProps,
            }}
          />
          <button
            type="button"
            className="absolute top-2 left-2 z-10 flex h-6 w-6 items-center justify-center rounded-md bg-black/60 text-white opacity-0 transition-opacity hover:bg-black/80 group-hover/image-item:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              removeSectionContentImage(args.sectionId, typeof args.field === 'string' ? args.field : args.field[0] ?? '', item.id);
            }}
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      ))}
    </>
  );
};

const editorFieldAdapter = {
  text: (args) => <EditorSectionTextField args={args} />,
  image: (args) => <EditorSectionImageField args={args} />,
  imageArray: (args) => <EditorSectionImageArrayField args={args} />,
} satisfies SectionFieldAdapter<EditorPageRenderContext>;

function EditorSectionWrapper<TVariantId extends SectionVariantId>({
  node,
  context,
  children,
  rootIndex,
}: SectionWrapperProps<TVariantId, EditorPageRenderContext>) {
  const removeNode = useBuilderStore((state) => state.removeNode);
  const [sectionMenuState, setSectionMenuState] = useState<'design' | 'content' | 'main-content' | false>(false);
  const [isHovered, setIsHovered] = useState(false);
  const isSelected = context.selectedNodeId === node.id;
  const showSectionToolbar = isSelected || (!context.selectedNodeId && isHovered);
  const isRootSection = rootIndex !== undefined;
  const isFirst = rootIndex === 0;
  const mainContentEditor = getSectionMainContentEditor(node.variantId);

  useEffect(() => {
    if (!isSelected) {
      setSectionMenuState(false);
    }
  }, [isSelected]);

  const handleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    context.selectNode(node.id);
  };

  return (
    <div
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-node-id={node.id}
      data-node-type="section"
      data-variant-id={node.variantId}
      className={cn(
        'relative border border-transparent',
        isSelected && 'border-page-editor-accent',
        !isSelected && isHovered && ' border-page-editor-accent/50',
      )}
    >
      {isRootSection && isFirst && (isSelected || isHovered) ? (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[60]">
          <AddSectionButton insertIndex={0} />
        </div>
      ) : null}

      {isSelected ? (
        <Button variant="secondary" className="absolute top-2 left-2 h-12 z-[60] flex items-center gap-2 pointer-events-none">
          <span className="font-medium">{node.variantId}</span>
        </Button>
      ) : null}

      {showSectionToolbar ? (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.1 }}
          className="absolute top-2 right-2 z-[60]"
        >
          <div className="relative">
            <motion.div
              layout
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="absolute inset-0 rounded-2xl bg-white shadow-[0px_0px_0px_1px_rgba(0,0,0,0.05),0px_4px_16px_0px_rgba(0,0,0,0.1),inset_0_1px_0_0_white] outline-1 outline-neutral-200 pointer-events-none"
            />
            <AnimatePresence mode="popLayout">
              {sectionMenuState === false ? (
                <motion.div
                  key="collapsed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0 }}
                  className="relative z-10 flex h-12 items-center justify-center p-1 text-neutral-600"
                >
                  <ButtonBarIconTextButton
                    icon={Loader}
                    onClick={() => setSectionMenuState('design')}
                  >
                    <Trans>Design</Trans>
                  </ButtonBarIconTextButton>
                  <ButtonBarIconTextButton
                    icon={Settings2}
                    onClick={() => setSectionMenuState('content')}
                  >
                    <Trans>Edit</Trans>
                  </ButtonBarIconTextButton>
                  {mainContentEditor ? (
                    <ButtonBarIconTextButton
                      icon={FileText}
                      onClick={() => setSectionMenuState('main-content')}
                    >
                      {mainContentEditor.label.replace(/^Edit\s/, '')}
                    </ButtonBarIconTextButton>
                  ) : null}
                </motion.div>
              ) : (
                <motion.div
                  key="expanded"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: 0.1 }}
                  className="relative z-10 flex w-96 min-h-72 flex-col items-start gap-2 p-2 text-neutral-600 pointer-events-auto"
                  onMouseDown={(event) => event.stopPropagation()}
                >
                  <div className="flex gap-2 justify-between w-full">
                    <button
                      className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-neutral-100"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSectionMenuState(false);
                      }}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <Trans>Back</Trans>
                    </button>
                    {sectionMenuState === 'content' || sectionMenuState === 'main-content' ? (
                      <button
                        className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-neutral-100"
                        onClick={(event) => {
                          event.stopPropagation();
                          removeNode(node.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                        <Trans>Delete</Trans>
                      </button>
                    ) : null}
                  </div>
                  <div
                    className="px-4 w-full max-h-[70vh] overflow-y-auto"
                    onMouseDown={(event) => event.stopPropagation()}
                  >
                    {sectionMenuState === 'design' ? <SectionDesignEditor /> : null}
                    {sectionMenuState === 'content' ? <SectionPropsEditor /> : null}
                    {sectionMenuState === 'main-content' ? <SectionMainContentEditor /> : null}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      ) : null}

      {children}

      {isRootSection && (isSelected || isHovered) ? (
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-[60]">
          <AddSectionButton insertIndex={(rootIndex ?? 0) + 1} />
        </div>
      ) : null}
    </div>
  );
}

export const editorPageAdapter = definePageRenderAdapter<EditorPageRenderContext>({
  atomRenderers: editorAtomRenderers,
  sectionRenderers: {
    'blog-posts': EditorBlogPostsSectionRenderer,
    'contact-form': EditorContactFormSectionRenderer,
    'testimonials-grid': EditorTestimonialsGridSectionRenderer,
    'features-cards': EditorFeaturesCardsSectionRenderer,
  },
  fieldAdapter: editorFieldAdapter,
  AtomWrapper: EditorAtomWrapper,
  SectionWrapper: EditorSectionWrapper,
  EmptySlot: EditorEmptySlot,
  AppendSlot: EditorAppendSlot,
  renderMissingNode: (nodeId) => (
    <div className="p-4 border border-red-300 bg-red-50 rounded-lg">
      <p className="text-red-600 text-sm"><Trans>Invalid node: {nodeId}</Trans></p>
    </div>
  ),
  renderUnknownSection: (section) => (
    <p><Trans>unknown variant {section.variantId}</Trans></p>
  ),
});

const AddSectionButton = ({ insertIndex }: { insertIndex: number }) => {
  const { t } = useLingui();
  const [open, setOpen] = React.useState(false);
  const addSectionToPage = useBuilderStore((state) => state.addSectionToPage);
  const { projectId } = useParams({ strict: false });

  const items: SidebarDialogItem[] = createSectionCatalogItems(sectionRegistry, async (variantId) => {
    setOpen(false);
    const sectionProps: Record<string, unknown> = {};

    if (variantId === 'contact-form' && projectId) {
      try {
        const defaultForm = await orpc.form.ensureDefault.call({
          projectId: projectId as ProjectId,
        });
        sectionProps.formId = defaultForm.id;
        queryClient.invalidateQueries({
          queryKey: orpc.form.getAll.key({ input: { projectId: projectId as ProjectId } }),
        });
      } catch (error) {
        console.error('Failed to create default contact form', error);
      }
    }

    const createdSection = createSection(variantId, sectionProps);

    if (createdSection) {
      addSectionToPage(createdSection, insertIndex);
    }
  });

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex items-center gap-1 pl-2 pr-3.5 py-1.5',
          'text-xs font-medium',
          'text-white bg-page-editor-accent',
          'rounded-lg',
          'transition-colors',
        )}
      >
        <Plus className="w-4 h-4" /> <Trans>Add section</Trans>
      </button>
      <SidebarDialog open={open} onOpenChange={setOpen} items={items} title={t`Add Section`} />
    </>
  );
};

function useEditorRenderContext(): EditorPageRenderContext {
  const { projectId } = useParams({ strict: false });
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const updateProps = useBuilderStore((state) => state.updateProps);
  const updateSectionContent = useBuilderStore((state) => state.updateSectionContent);

  return {
    projectId,
    selectedNodeId,
    selectNode,
    updateProps,
    updateSectionContent,
  };
}

interface SectionRendererProps {
  nodeId: string;
  index?: number;
  totalSections?: number;
}

export const SectionRenderer: React.FC<SectionRendererProps> = ({
  nodeId,
  index = 0,
  totalSections,
}) => {
  const nodes = useBuilderStore((state) => state.page.nodes);
  const context = useEditorRenderContext();

  return (
    <PageRenderNode
      nodeId={nodeId}
      nodes={nodes}
      context={context}
      adapter={editorPageAdapter}
      rootIndex={index}
      totalRootNodes={totalSections}
    />
  );
};

export const PageRenderer: React.FC = () => {
  const rootOrder = useBuilderStore((state) => state.page.rootOrder);
  const nodes = useBuilderStore((state) => state.page.nodes);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const context = useEditorRenderContext();

  const handleCanvasClick = () => {
    selectNode(null);
  };

  if (rootOrder.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-muted-foreground text-sm"><Trans>No sections yet</Trans></p>
        <AddSectionButton insertIndex={0} />
      </div>
    );
  }

  const document = { rootOrder, nodes } satisfies {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
  };

  return (
    <div onClick={handleCanvasClick} className="min-h-full">
      <PageNodeTree
        document={document}
        context={context}
        adapter={editorPageAdapter}
      />
    </div>
  );
};

export default SectionRenderer;
