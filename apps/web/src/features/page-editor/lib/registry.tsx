import React from 'react';
import {
  type HeroSectionProps,
  type ButtonProps,
  type TextBlockProps,
  type ContainerProps,
  type ComponentType,
  type BaseComponentProps
} from './types';

const TextBlock: React.FC<TextBlockProps> = ({ content, style, ...props }) => (
  <p style={{ lineHeight: '1.6', ...style }} {...props}>{content}</p>
);

const RootNode: React.FC<BaseComponentProps> = ({ children }) => (
  <div className='flex flex-col'>
    {children}
  </div>
)

type RegistryMap = Record<ComponentType, React.FC<any>>;

export const ComponentRegistry: RegistryMap = {
  TextBlock,
  RootNode
};

// 3. Typed Default Props
export const defaultProps: Record<ComponentType, Record<string, any>> = {
  TextBlock: { content: 'Start typing...' },
  RootNode: {}
};