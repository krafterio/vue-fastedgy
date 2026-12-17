/*
 * Copyright Krafter SAS <developer@krafter.io>
 * MIT License (see LICENSE file).
 */

import { ref } from 'vue';
import { useMetadataStore } from '../stores/metadata.js';

const cleaned = (text) => String(text ?? '').trim();

/**
 * The translatable fields of a model, in the locales its metadata gives each of them: the default locale first, then
 * the other available ones. A field has no locale until the metadata is read.
 *
 * @param {string} model - The metadata name of the model
 */
export function useTranslatableFields(model) {
    const fields = ref({});

    void useMetadataStore()
        .getMetadata(model)
        .then((metadata) => {
            fields.value = metadata?.fields ?? {};
        });

    /**
     * @param {string} field
     * @returns {string[]}
     */
    const locales = (field) => fields.value[field]?.locales ?? [];

    return {
        locales,

        /**
         * The text a field reads without a locale of its own: the one of the first of its locales that holds one.
         *
         * @param {string} field
         * @param {Record<string, string|null>|null|undefined} texts
         * @returns {string}
         */
        textOf: (field, texts) =>
            locales(field)
                .map((code) => cleaned(texts?.[code]))
                .find(Boolean) ?? '',

        /**
         * The translations of a field as a form writes them back: each locale its text, `null` for one emptied, so
         * the server removes it.
         *
         * @param {string} field
         * @param {Record<string, string|null>|null|undefined} texts
         * @returns {Record<string, string|null>}
         */
        translationsOf: (field, texts) =>
            Object.fromEntries(locales(field).map((code) => [code, cleaned(texts?.[code]) || null])),
    };
}
