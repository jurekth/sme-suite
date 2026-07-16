/**
 * Editor Content - Node Types
 *
 * Defines the core node structure for the page builder.
 * Uses discriminated unions for type-safe node handling.
 * This is the canonical source of truth for all node types.
 */
// =============================================================================
// TYPE GUARDS
// =============================================================================
/**
 * Type guard to check if a node is a SectionNode.
 */
export function isSectionNode(node) {
    return node.type === 'section';
}
/**
 * Type guard to check if a node is a structured slot item.
 */
export function isAtomNode(node) {
    return node.type === 'atom';
}
/**
 * Type guard to check if a node can contain child slots.
 */
export function isContainerNode(node) {
    return isSectionNode(node);
}
