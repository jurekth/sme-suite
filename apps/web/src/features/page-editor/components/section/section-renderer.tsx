import React, { useEffect, useState } from 'react';
import { ChevronLeft, Loader, Plus, Settings2, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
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
  createSection,
  definePageRenderAdapter,
  getAtomEntry,
  getSlotDefinition,
  sectionRegistry,
  type AtomType,
  type BuilderNode,
  type SectionFieldAdapter,
  type SectionImageFieldRenderArgs,
  type SectionNode,
  type SectionRenderComponent,
  type SectionTextFieldRenderArgs,
  type SectionVariantId,
  type SectionWrapperProps,
  type SlotControlProps,
} from '@sme-suite/editor-content';
import { useBuilderStore } from '@f/page-editor/lib/store';

import {
  EditorAtomWrapper,
  editorAtomRenderers,
  type EditorPageRenderContext,
} from '../atom/atom-renderer';
import { createSectionCatalogItems } from '../../lib/section-catalog';
import { ButtonBarIconTextButton } from './button-bar';
import { SectionDesignEditor } from './section-design-editor';
import { SectionPropsEditor } from './section-props-editor';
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
      aria-label={`Add ${label}`}
      onClick={(event) => event.stopPropagation()}
    >
      <Plus className="h-4 w-4" />
    </button>
  ) : (
    <button
      type="button"
      className="flex min-h-24 w-full items-center justify-center rounded-lg border border-dashed border-page-editor-accent/45 bg-page-editor-accent/5 text-page-editor-accent transition-colors hover:border-page-editor-accent hover:bg-page-editor-accent/10"
      aria-label={`Add ${label}`}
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
              Add atom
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
  const [pickerOpen, setPickerOpen] = useState(false);
  const projectId = args.context.projectId as ProjectId | undefined;
  const { data: imageUrlData } = useMediaUrl({
    projectId,
    mediaId: args.value?.mediaId,
    options: { width: 960, resizeType: 'fit' },
  });
  const imageUrl = imageUrlData?.url ?? args.value?.mediaUrl;

  const handleSelectImage = (image: MediaImage) => {
    args.context.updateSectionContent(args.sectionId, args.field, {
      mediaId: image.id,
      alt: image.originalFilename,
    });
    setPickerOpen(false);
  };

  return (
    <>
      <button
        type="button"
        className="group relative block w-full rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-page-editor-accent"
        onClick={(event) => {
          event.stopPropagation();
          args.context.selectNode(args.sectionId);
          setPickerOpen(true);
        }}
      >
        <ImageAtom
          {...args.imageProps}
          mediaId={args.value?.mediaId}
          mediaUrl={imageUrl}
          alt={args.value?.alt ?? ''}
          caption={args.value?.caption}
        />
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-neutral-950 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
          Replace
        </span>
      </button>
      {projectId ? (
        <ImagePickerPopover
          projectId={projectId}
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          onSelect={handleSelectImage}
          selectedId={args.value?.mediaId as never}
        />
      ) : null}
    </>
  );
};

const editorFieldAdapter = {
  text: (args) => <EditorSectionTextField args={args} />,
  image: (args) => <EditorSectionImageField args={args} />,
} satisfies SectionFieldAdapter<EditorPageRenderContext>;

function EditorSectionWrapper<TVariantId extends SectionVariantId>({
  node,
  context,
  children,
  rootIndex,
}: SectionWrapperProps<TVariantId, EditorPageRenderContext>) {
  const removeNode = useBuilderStore((state) => state.removeNode);
  const [sectionMenuState, setSectionMenuState] = useState<'design' | 'content' | false>(false);
  const [isHovered, setIsHovered] = useState(false);
  const isSelected = context.selectedNodeId === node.id;
  const showSectionToolbar = isSelected || (!context.selectedNodeId && isHovered);
  const isRootSection = rootIndex !== undefined;
  const isFirst = rootIndex === 0;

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
                    Design
                  </ButtonBarIconTextButton>
                  <ButtonBarIconTextButton
                    icon={Settings2}
                    onClick={() => setSectionMenuState('content')}
                  >
                    Edit
                  </ButtonBarIconTextButton>
                </motion.div>
              ) : (
                <motion.div
                  key="expanded"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: 0.1 }}
                  className="relative z-10 flex w-96 min-h-72 flex-col items-start gap-2 p-2 text-neutral-600"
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
                      Back
                    </button>
                    {sectionMenuState === 'content' ? (
                      <button
                        className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-neutral-100"
                        onClick={(event) => {
                          event.stopPropagation();
                          removeNode(node.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    ) : null}
                  </div>
                  <div className="px-4 w-full">
                    {sectionMenuState === 'design' ? <SectionDesignEditor /> : null}
                    {sectionMenuState === 'content' ? <SectionPropsEditor /> : null}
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
    'contact-form': EditorContactFormSectionRenderer,
  },
  fieldAdapter: editorFieldAdapter,
  AtomWrapper: EditorAtomWrapper,
  SectionWrapper: EditorSectionWrapper,
  EmptySlot: EditorEmptySlot,
  AppendSlot: EditorAppendSlot,
  renderMissingNode: (nodeId) => (
    <div className="p-4 border border-red-300 bg-red-50 rounded-lg">
      <p className="text-red-600 text-sm">Invalid node: {nodeId}</p>
    </div>
  ),
  renderUnknownSection: (section) => (
    <p>unknown variant {section.variantId}</p>
  ),
});

const AddSectionButton = ({ insertIndex }: { insertIndex: number }) => {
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
        <Plus className="w-4 h-4" /> Add section
      </button>
      <SidebarDialog open={open} onOpenChange={setOpen} items={items} title="Add Section" />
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
        <p className="text-muted-foreground text-sm">No sections yet</p>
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
