/*
 * Copyright Krafter SAS <developer@krafter.io>
 * MIT License (see LICENSE file).
 */

import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { useTranslatableFields } from '../composables/translatable-fields.js';
import { useMetadataStore } from '../stores/metadata.js';

describe('useTranslatableFields', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        useMetadataStore().setMetadatas({
            product: {
                name: 'product',
                fields: { name: { type: 'string', translatable: true, locales: ['en', 'fr', 'de'] } },
            },
        });
    });

    it('gives a field the locales of its metadata, the default one first', async () => {
        const { locales } = useTranslatableFields('product');
        await flushPromises();

        expect(locales('name')).toEqual(['en', 'fr', 'de']);
        expect(locales('price')).toEqual([]);
    });

    it('reads the text of the first locale that holds one', async () => {
        const { textOf } = useTranslatableFields('product');
        await flushPromises();

        expect(textOf('name', { fr: ' Chaise ', de: 'Stuhl' })).toBe('Chaise');
        expect(textOf('name', { en: 'Chair', fr: 'Chaise' })).toBe('Chair');
        expect(textOf('name', null)).toBe('');
    });

    it('writes every locale back, an emptied one as null', async () => {
        const { translationsOf } = useTranslatableFields('product');
        await flushPromises();

        expect(translationsOf('name', { fr: 'Chaise ', de: ' ' })).toEqual({ en: null, fr: 'Chaise', de: null });
    });
});
