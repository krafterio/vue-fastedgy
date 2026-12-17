/**
 * The translatable fields of a model, in the locales its metadata gives each of them: the default locale first, then
 * the other available ones. A field has no locale until the metadata is read.
 *
 * @param {string} model - The metadata name of the model
 */
export declare function useTranslatableFields(model: string): {
    locales: (field: string) => string[];
    /**
     * The text a field reads without a locale of its own: the one of the first of its locales that holds one.
     *
     * @param {string} field
     * @param {Record<string, string|null>|null|undefined} texts
     * @returns {string}
     */
    textOf: (field: string, texts: Record<string, string | null> | null | undefined) => string;
    /**
     * The translations of a field as a form writes them back: each locale its text, `null` for one emptied, so
     * the server removes it.
     *
     * @param {string} field
     * @param {Record<string, string|null>|null|undefined} texts
     * @returns {Record<string, string|null>}
     */
    translationsOf: (field: string, texts: Record<string, string | null> | null | undefined) => Record<string, string | null>;
};
//# sourceMappingURL=translatable-fields.d.ts.map