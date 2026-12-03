/**
 * Composable for managing row selection in data iterators
 *
 * @param {Object} options - Configuration options
 * @param {boolean} [options.enabled=false] - Whether selection is enabled
 * @param {import('vue').Ref<Array>} options.items - Reference to current items
 * @param {import('vue').Ref<number>} options.total - Reference to total count
 * @param {import('vue').Ref<any>} [options.filter] - Filter the list reads its records with, what `chosen()` sends in the all mode
 * @returns {Object} Selection state and methods
 */
export declare function useSelection({ enabled, items, total, filter }: {
    enabled?: boolean;
    items: import('vue').Ref<any[]>;
    total: import('vue').Ref<number>;
    filter?: import('vue').Ref<any>;
}): any;
//# sourceMappingURL=selection.d.ts.map