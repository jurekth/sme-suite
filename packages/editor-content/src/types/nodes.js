/**
 * Editor Content - Node Types
 *
 * Defines the core node structure for the page builder.
 * Uses discriminated unions for type-safe node handling.
 */
// =============================================================================
// TYPE GUARDS
// =============================================================================
/**
 * Type guard to check if a node is a SectionNode.
 */
export function isSectionNode(node) {
    return node.type === 'SECTION';
}
/**
 * Type guard to check if a node is a ComponentNode.
 */
export function isComponentNode(node) {
    return node.type === 'COMPONENT';
}
