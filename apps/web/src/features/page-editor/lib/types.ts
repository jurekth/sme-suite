import { type CSSProperties, type ReactNode } from 'react';

// --- 1. Action Types (Events) ---
export type ActionType = 'NAVIGATE' | 'ALERT' | 'SUBMIT_FORM';

export interface ActionPayload {
  type: ActionType;
  payload: string | Record<string, unknown>;
}

// --- 2. Component Prop Interfaces ---
// Base props shared by all components
export interface BaseComponentProps {
  id?: string;
  style?: CSSProperties;
  className?: string;
  children?: ReactNode;
  // Allow loose indexing for dynamic builder flexibility
  [key: string]: unknown; 
}

export interface HeroSectionProps extends BaseComponentProps {
  title: string;
  background?: string;
}

export interface ButtonProps extends BaseComponentProps {
  label: string;
  action?: ActionPayload;
  variant?: 'primary' | 'secondary';
}

export interface TextBlockProps extends BaseComponentProps {
  content: string;
  fontSize?: number;
}

export interface ContainerProps extends BaseComponentProps {
  padding?: string;
  display?: 'flex' | 'block' | 'grid';
  direction?: 'row' | 'column';
}

// --- 3. The Node Union ---
// This list restricts what can be put into the JSON
export type ComponentType = 'TextBlock' | 'RootNode';

// --- 4. The Recursive JSON Data Structure ---
export interface CNode {
  id: string;
  type: ComponentType;
  // We use a generic Record here because the specific shape depends on 'type'
  // and validating discriminated unions in deep recursive JSON is complex.
  props: Record<string, any>; 
  children?: CNode[];
}