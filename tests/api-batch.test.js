/*
 * Copyright Krafter SAS <developer@krafter.io>
 * MIT License (see LICENSE file).
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

const fetcher = {
    patch: vi.fn(() => Promise.resolve({ data: [] })),
    delete: vi.fn(() => Promise.resolve({})),
    post: vi.fn(() => Promise.resolve({ data: [] })),
};

vi.mock('../composables/fetcher.js', () => ({ useFetcher: () => fetcher }));
vi.mock('../stores/metadata.js', () => ({
    useMetadataStore: () => ({
        getMetadatas: () => Promise.resolve({}),
        getMetadata: () => Promise.resolve({ api_name: 'queued_tasks' }),
    }),
}));

const { useApiModel } = await import('../composables/api.js');

describe('the batch calls of an api model', () => {
    beforeEach(() => vi.clearAllMocks());

    it('names the records chosen one by one in the body', async () => {
        await useApiModel('queued_task', { prefix: '/console' }).batchUpdate({ ids: [1, 2] }, { state: 'waiting' });

        const [url, body, { headers }] = fetcher.patch.mock.calls[0];

        expect(url).toBe('/console/queued_tasks/batch');
        expect(body).toEqual({ ids: [1, 2], values: { state: 'waiting' } });
        expect(headers['X-Filter']).toBeUndefined();
    });

    it('sends the filter of the list in its header and the records left out in the body', async () => {
        const api = useApiModel('queued_task');

        await api.batchDelete({ filter: [['state', '=', 'done']], except: [3] });
        await api.batchDuplicate({ filter: [['state', '=', 'failed']], except: [] }, { fields: ['state'] });

        const [deleteUrl, { body, headers }] = fetcher.delete.mock.calls[0];
        const [duplicateUrl, duplicateBody, duplicate] = fetcher.post.mock.calls[0];

        expect([deleteUrl, body, headers['X-Filter']]).toEqual([
            '/queued_tasks/batch',
            { except: [3] },
            '[["state","=","done"]]',
        ]);
        expect([duplicateUrl, duplicateBody, duplicate.headers['X-Filter'], duplicate.headers['X-Fields']]).toEqual([
            '/queued_tasks/batch/duplicate',
            { except: [] },
            '[["state","=","failed"]]',
            'state',
        ]);
    });
});
