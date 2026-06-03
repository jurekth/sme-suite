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

export interface SectionImageValue {
  mediaId?: string;
  mediaUrl?: string;
  alt: string;
  caption?: string;
}

export interface SectionImageFieldRenderArgs<TContext>
  extends SectionFieldAdapterContext<TContext> {
  field: SectionFieldPath;
  value?: SectionImageValue | null;
  imageProps: Omit<ImageAtomProps, 'mediaId' | 'mediaUrl' | 'alt' | 'caption'>;
}

export interface SectionFieldAdapter<TContext> {
  text?: (args: SectionTextFieldRenderArgs<TContext>) => ReactNode;
  image?: (args: SectionImageFieldRenderArgs<TContext>) => ReactNode;
}

interface SectionFieldScopeValue<TContext = unknown> {
  sectionId: string;
  variantId: SectionVariantId;
  context: TContext;
  adapter?: SectionFieldAdapter<TContext>;
}

const SectionFieldScopeContext = createContext<SectionFieldScopeValue | null>(null);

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
    />
  );
}
