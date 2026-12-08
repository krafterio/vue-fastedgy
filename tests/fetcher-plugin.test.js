/*
 * Copyright Krafter SAS <developer@krafter.io>
 * MIT License (see LICENSE file).
 */

import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from 'vue';
import { fetch } from '../network/fetch.js';
import { createFetcher } from '../plugins/fetcher.js';
import { ORIGIN_HEADER } from '../utils/origin.js';

const sentHeaders = (spy) => spy.mock.calls.at(-1)[1].headers ?? {};

describe('createFetcher', () => {
    let fetchSpy;

    beforeEach(() => {
        setActivePinia(createPinia());
        fetchSpy = vi.fn().mockResolvedValue({ ok: true, status: 204, headers: { get: () => null } });
        window.fetch = fetchSpy;
    });

    it('listens to the requests of an application while it lives, and no longer', async () => {
        const app = createApp({ render: () => null }).use(createFetcher());

        app.mount(document.createElement('div'));
        await fetch('/notes');

        expect(sentHeaders(fetchSpy)[ORIGIN_HEADER]).toBeDefined();

        app.unmount();
        await fetch('/notes');

        expect(sentHeaders(fetchSpy)[ORIGIN_HEADER]).toBeUndefined();
    });

    it('sends the timezone the application runs in', async () => {
        const app = createApp({ render: () => null }).use(createFetcher());

        app.mount(document.createElement('div'));
        await fetch('/notes');

        expect(sentHeaders(fetchSpy)['X-Timezone']).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);

        app.unmount();
    });

    it('reads the language from the resolver it is given, and sends none while it has none', async () => {
        let locale = 'de';
        const app = createApp({ render: () => null }).use(createFetcher({ locale: () => locale }));

        app.mount(document.createElement('div'));
        await fetch('/notes');

        expect(sentHeaders(fetchSpy)['Accept-Language']).toBe('de');

        locale = null;
        await fetch('/notes');

        expect(sentHeaders(fetchSpy)['Accept-Language']).toBeUndefined();

        app.unmount();
    });

    it('reads the timezone from the resolver it is given, and sends none while it has none', async () => {
        let timezone = 'America/Guadeloupe';
        const app = createApp({ render: () => null }).use(createFetcher({ timezone: () => timezone }));

        app.mount(document.createElement('div'));
        await fetch('/notes');

        expect(sentHeaders(fetchSpy)['X-Timezone']).toBe('America/Guadeloupe');

        timezone = null;
        await fetch('/notes');

        expect(sentHeaders(fetchSpy)['X-Timezone']).toBeUndefined();

        app.unmount();
    });
});
