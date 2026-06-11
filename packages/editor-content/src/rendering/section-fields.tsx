import { createContext, useContext, type ReactNode } from 'react';

import { ImageAtom, type ImageAtomProps } from '../atoms/ImageAtom';
import { TextAtom, type TextAtomProps } from '../atoms/TextAtom';
import type { SectionVariantId } from '../types/section';

export type SectionFieldPath = string | readonly string[];

export interface PageSectionRecord<TContent, TSettings> {
  id: string;
  variantId: SectionVariantId;
  content: TContent;
  settings: TSettings;
}

export interface SectionFieldAdapterContext<TContext> {
  sectionId: string;
  variantId: SectionVariantId;
  context: TContext;
}

export interface SectionTextFieldRenderArgs<TContext>
  extends SectionFieldAdapterContext<TContext> {
  field: SectionFieldPath;
  value: string;
  textProps: TextAtomProps;
  placeholder?: string;
}

export type SectionImageFit = 'cover' | 'contain';

export interface SectionImageFocalPoint {
  x: number;
  y: number;
}

export interface SectionImageValue {
  mediaId?: string;
  mediaUrl?: string;
  alt: string;
  caption?: string;
  fit?: SectionImageFit;
  focalPoint?: SectionImageFocalPoint;
}

export interface SectionImageArrayItem extends SectionImageValue {
  id: string;
}

export interface SectionImageFieldRenderArgs<TContext>
  extends SectionFieldAdapterContext<TContext> {
  field: SectionFieldPath;
  value?: SectionImageValue | null;
  imageProps: Omit<ImageAtomProps, 'mediaId' | 'mediaUrl' | 'alt' | 'caption'>;
}

export interface SectionImageArrayFieldRenderArgs<TContext>
  extends SectionFieldAdapterContext<TContext> {
  field: SectionFieldPath;
  items: SectionImageArrayItem[];
  imageProps: Omit<ImageAtomProps, 'mediaId' | 'mediaUrl' | 'alt' | 'caption'>;
}

export interface SectionFieldAdapter<TContext> {
  text?: (args: SectionTextFieldRenderArgs<TContext>) => ReactNode;
  image?: (args: SectionImageFieldRenderArgs<TContext>) => ReactNode;
  imageArray?: (args: SectionImageArrayFieldRenderArgs<TContext>) => ReactNode;
}

interface SectionFieldScopeValue<TContext = unknown> {
  sectionId: string;
  variantId: SectionVariantId;
  context: TContext;
  adapter?: SectionFieldAdapter<TContext>;
}

const SectionFieldScopeContext = createContext<SectionFieldScopeValue | null>(null);

export function getSectionImageObjectPosition(
  focalPoint: SectionImageFocalPoint | null | undefined,
): string | undefined {
  if (!focalPoint) {
    return undefined;
  }

  const x = Math.max(0, Math.min(1, focalPoint.x));
  const y = Math.max(0, Math.min(1, focalPoint.y));

  return `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
}

export interface SectionInstanceScopeProps<TContext> {
  sectionId: string;
  variantId: SectionVariantId;
  context: TContext;
  adapter?: SectionFieldAdapter<TContext>;
  children: ReactNode;
}

export function SectionInstanceScope<TContext>({
  sectionId,
  variantId,
  context,
  adapter,
  children,
}: SectionInstanceScopeProps<TContext>) {
  return (
    <SectionFieldScopeContext.Provider
      value={{
        sectionId,
        variantId,
        context,
        adapter: adapter as SectionFieldAdapter<unknown> | undefined,
      }}
    >
      {children}
    </SectionFieldScopeContext.Provider>
  );
}

function useSectionFieldScope() {
  return useContext(SectionFieldScopeContext);
}

export type SectionTextProps = Omit<TextAtomProps, 'content'> & {
  field: SectionFieldPath;
  value: string;
  placeholder?: string;
};

export function SectionText({
  field,
  value,
  placeholder,
  ...textProps
}: SectionTextProps) {
  const scope = useSectionFieldScope();
  const resolvedTextProps = {
    ...textProps,
    content: value,
  } as TextAtomProps;

  const rendered = scope?.adapter?.text?.({
    sectionId: scope.sectionId,
    variantId: scope.variantId,
    context: scope.context,
    field,
    value,
    textProps: resolvedTextProps,
    placeholder,
  });

  if (rendered !== undefined) {
    return <>{rendered}</>;
  }

  return <TextAtom {...resolvedTextProps} />;
}

export interface SectionImageProps
  extends Omit<ImageAtomProps, 'mediaId' | 'mediaUrl' | 'alt' | 'caption'> {
  field: SectionFieldPath;
  value?: SectionImageValue | null;
}

export function SectionImage({
  field,
  value,
  ...imageProps
}: SectionImageProps) {
  const scope = useSectionFieldScope();

  const rendered = scope?.adapter?.image?.({
    sectionId: scope.sectionId,
    variantId: scope.variantId,
    context: scope.context,
    field,
    value,
    imageProps,
  });

  if (rendered !== undefined) {
    return <>{rendered}</>;
  }

  return (
    <ImageAtom
      {...imageProps}
      mediaId={value?.mediaId}
      mediaUrl={value?.mediaUrl}
      alt={value?.alt ?? ''}
      caption={value?.caption}
      objectFit={value?.fit ?? imageProps.objectFit}
      objectPosition={getSectionImageObjectPosition(value?.focalPoint)}
    />
  );
}

export interface SectionImageArrayProps
  extends Omit<ImageAtomProps, 'mediaId' | 'mediaUrl' | 'alt' | 'caption'> {
  field: SectionFieldPath;
  items: SectionImageArrayItem[];
}

export function SectionImageArray({
  field,
  items,
  ...imageProps
}: SectionImageArrayProps) {
  const scope = useSectionFieldScope();

  if (items.length === 0) {
    return null;
  }

  const rendered = scope?.adapter?.imageArray?.({
    sectionId: scope.sectionId,
    variantId: scope.variantId,
    context: scope.context,
    field,
    items,
    imageProps,
  });

  if (rendered !== undefined) {
    return <>{rendered}</>;
  }

  const basePath = typeof field === 'string' ? [field] : [...field];

  return (
    <>
      {items.map((item) => (
        <SectionImage
          key={item.id}
          field={[...basePath, item.id]}
          value={item}
          {...imageProps}
        />
      ))}
    </>
  );
}
