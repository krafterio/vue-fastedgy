/**
 * Create and configure API model defaults.
 *
 * @param {{ export?: { defaultRelationDelimiter?: 'newline' | 'semicolon' | 'comma' } }} config - Configuration options
 * @returns {import("vue").Plugin} - Vue plugin
 *
 * @example
 * // In main.js
 * import { createApiModel } from 'vue-fastedgy';
 *
 * const apiModel = createApiModel({
 *     export: {
 *         defaultRelationDelimiter: 'semicolon'
 *     }
 * });
 *
 * app.use(apiModel);
 */
export declare function createApiModel(config?: {
    export?: {
        defaultRelationDelimiter?: 'newline' | 'semicolon' | 'comma';
    };
}): import("vue").Plugin;
/**
 * Get current API model configuration.
 *
 * @returns {{ export?: { defaultRelationDelimiter?: 'newline' | 'semicolon' | 'comma' } }}
 */
export declare function getApiModelConfig(): {
    export?: {
        defaultRelationDelimiter?: 'newline' | 'semicolon' | 'comma';
    };
};
/**
 * List action with pagination and filters
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {{ page?: number, size?: number, fields?: string|string[], filter?: string|object, orderBy?: string|string[] }} query - Standardized query parameters
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<{data: {items: any[], total: number, limit: number, offset: number, total_pages: number}}>}
 */
export declare function listAction(modelName: string, query?: {
    page?: number;
    size?: number;
    fields?: string | string[];
    filter?: string | object;
    orderBy?: string | string[];
}, params?: {
    prefix?: string;
    headers?: object;
}): Promise<{
    data: {
        items: any[];
        total: number;
        limit: number;
        offset: number;
        total_pages: number;
    };
}>;
/**
 * Get action - retrieve a single item by ID
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {string|number} id - Item ID
 * @param {{ fields?: string|string[] }} options - Options for field selection
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<{data: any}>}
 */
export declare function getAction(modelName: string, id: string | number, options?: {
    fields?: string | string[];
}, params?: {
    prefix?: string;
    headers?: object;
}): Promise<{
    data: any;
}>;
/**
 * Create action - create a new item
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {object} payload - Data to create
 * @param {{ fields?: string|string[] }} options - Options for field selection
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<{data: any}>}
 */
export declare function createAction(modelName: string, payload: object, options?: {
    fields?: string | string[];
}, params?: {
    prefix?: string;
    headers?: object;
}): Promise<{
    data: any;
}>;
/**
 * Patch action - update an existing item
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {string|number} id - Item ID
 * @param {object} payload - Data to update
 * @param {{ fields?: string|string[] }} options - Options for field selection
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<{data: any}>}
 */
export declare function patchAction(modelName: string, id: string | number, payload: object, options?: {
    fields?: string | string[];
}, params?: {
    prefix?: string;
    headers?: object;
}): Promise<{
    data: any;
}>;
/**
 * Delete action - delete an item
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {string|number} id - Item ID
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<void>}
 */
export declare function deleteAction(modelName: string, id: string | number, params?: {
    prefix?: string;
    headers?: object;
}): Promise<void>;
export type BatchRecords = {
    ids: Array<string | number>;
} | {
    filter: any;
    except: Array<string | number>;
};
/**
 * Batch update action - the same values written to every record of a batch, in one transaction
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {BatchRecords} records
 * @param {object} payload - Values written to each record
 * @param {{ fields?: string|string[] }} options - Fields of the records answered
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<{data: any[]}>}
 */
export declare function batchUpdateAction(modelName: string, records: BatchRecords, payload: object, options?: {
    fields?: string | string[];
}, params?: {
    prefix?: string;
    headers?: object;
}): Promise<{
    data: any[];
}>;
/**
 * Batch delete action - every record of a batch deleted, in one transaction
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {BatchRecords} records
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<void>}
 */
export declare function batchDeleteAction(modelName: string, records: BatchRecords, params?: {
    prefix?: string;
    headers?: object;
}): Promise<void>;
/**
 * Batch duplicate action - a copy of every record of a batch, in one transaction, where the model enables it
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {BatchRecords} records
 * @param {{ fields?: string|string[] }} options - Fields of the copies answered
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<{data: any[]}>}
 */
export declare function batchDuplicateAction(modelName: string, records: BatchRecords, options?: {
    fields?: string | string[];
}, params?: {
    prefix?: string;
    headers?: object;
}): Promise<{
    data: any[];
}>;
/**
 * Action a model answers to outside the routes generated for it.
 *
 * The api name and the surface are resolved as they are everywhere else, so a
 * model with an endpoint of its own is still addressed by its metadata name.
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {string} method - get, post, patch, put or delete
 * @param {string} path - What follows the model in the url, e.g. '/12/generate-image'
 * @param {object} [body] - Body of a write
 * @param {{ fields?: string|string[], filter?: string|object, page?: number, size?: number,
 *           limit?: number, offset?: number, orderBy?: string|string[] }} [query]
 * @param {{ prefix?: string, headers?: object }} [params]
 * @returns {Promise<{data: any}>} An action that writes announces it, as a create
 *   or an update does, on the model as a whole: its path does not say which record
 */
export declare function actionRequest(modelName: string, method: string, path?: string, body?: object, query?: {
    fields?: string | string[];
    filter?: string | object;
    page?: number;
    size?: number;
    limit?: number;
    offset?: number;
    orderBy?: string | string[];
}, params?: {
    prefix?: string;
    headers?: object;
}): Promise<{
    data: any;
}>;
/**
 * Export action - export items in a specific format
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {{ page?: number, size?: number, fields?: string|string[], filter?: string|object, orderBy?: string|string[], format?: string, relationDelimiter?: 'newline' | 'semicolon' | 'comma' }} query - Standardized query parameters
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<any>}
 */
export declare function exportAction(modelName: string, query?: {
    page?: number;
    size?: number;
    fields?: string | string[];
    filter?: string | object;
    orderBy?: string | string[];
    format?: string;
    relationDelimiter?: 'newline' | 'semicolon' | 'comma';
}, params?: {
    prefix?: string;
    headers?: object;
}): Promise<any>;
/**
 * Import template action - download an import template file
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {{ fields?: string|string[], format?: string }} query - Query parameters (format: csv, xlsx, ods)
 * @param {{ prefix?: string, headers?: object }} params - Optional parameters
 * @returns {Promise<any>}
 */
export declare function importTemplateAction(modelName: string, query?: {
    fields?: string | string[];
    format?: string;
}, params?: {
    prefix?: string;
    headers?: object;
}): Promise<any>;
/**
 * Import action - import items from a file (CSV, XLSX, ODS)
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {File} file - File to import
 * @param {{ prefix?: string, headers?: object, delimiter?: string }} params - Optional parameters, `delimiter` being the column delimiter of a CSV, detected by the server when absent
 * @returns {Promise<{data: {success: number, errors: number, created: number, updated: number, error_details?: Array<{row: number, error: string, data: object}>}}>}
 */
export declare function importAction(modelName: string, file: File, params?: {
    prefix?: string;
    headers?: object;
    delimiter?: string;
}): Promise<{
    data: {
        success: number;
        errors: number;
        created: number;
        updated: number;
        error_details?: Array<{
            row: number;
            error: string;
            data: object;
        }>;
    };
}>;
/**
 * Write a record and hold what the form needs to know while it is written.
 *
 * The id decides: a record that has one is updated, a record that has none is
 * created. A write already under way is not started twice, and a server that
 * refuses raises, the form saying so as it sees fit.
 *
 * @param {string|object} model - Model name: metadata 'name' or 'api_name', or an api model
 * @param {{params?: object, fields?: string|string[]}} [options]
 * @returns {{saving: import("vue").Ref<boolean>,
 *            save: (id: (string|number|null), payload: object) => Promise<any>,
 *            remove: (id: (string|number)) => Promise<void>}}
 *
 * @example
 * const { saving, save, remove } = useApiForm('vehicle');
 *
 * await save(vehicle.id, { name });
 */
export declare function useApiForm(model: string | object, options?: {
    params?: object;
    fields?: string | string[];
}): {
    saving: import("vue").Ref<boolean>;
    save: (id: (string | number | null), payload: object) => Promise<any>;
    remove: (id: (string | number)) => Promise<void>;
};
/**
 * Create an API service for a model.
 *
 * @param {string} modelName - Model name: metadata 'name' or 'api_name'
 * @param {{ prefix?: string, headers?: object }} defaultParams - Default parameters
 * @returns {
 *  modelName: string,
 *  prefix: string,
 *  action: (method, path, body = undefined, query = {}, params = {}) => Promise<{data: any}>,
 *  list: (query = {}, params = {}) => Promise<{data: {items: any[], total: number, limit: number, offset: number, total_pages: number}}>,
 *  get: (id, options = {}, params = {}) => Promise<{data: any}>,
 *  siblings: (id, query = {}, params = {}) => Promise<{data: {previous: number|null, next: number|null, position: number|null, total: number|null}}>,
 *  translations: (id, params = {}) => Promise<{data: Record<string, Record<string, string>>}>,
 *  create: (payload, options = {}, params = {}) => Promise<{data: any}>,
 *  update: (id, payload, options = {}, params = {}) => Promise<{data: any}>,
 *  delete: (id, params = {}) => Promise<void>,
 *  batchUpdate: (records, payload, options = {}, params = {}) => Promise<{data: any[]}>,
 *  batchDelete: (records, params = {}) => Promise<void>,
 *  batchDuplicate: (records, options = {}, params = {}) => Promise<{data: any[]}>,
 *  export: (query = {}, params = {}) => Promise<any>,
 *  importTemplate: (query = {}, params = {}) => Promise<any>,
 *  import: (file, params = {}) => Promise<{data: {success: number, errors: number, created: number, updated: number, error_details?: Array<{row: number, error: string, data: object}>}}>
 * } - Service with CRUD methods
 */
export declare function useApiModel(modelName: string, defaultParams?: {
    prefix?: string;
    headers?: object;
}): any;
//# sourceMappingURL=api.d.ts.map