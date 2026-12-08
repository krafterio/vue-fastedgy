/*
 * Copyright Krafter SAS <developer@krafter.io>
 * MIT License (see LICENSE file).
 */

import { computed, reactive, ref, watch } from 'vue';
import { useApiModel } from './api.js';
import { useMetadataStore } from '../stores/metadata.js';
import { formatApiError } from '../utils/validations.js';

/**
 * Maps a server field type to the input component that edits it.
 *
 * This is the piece that decides whether a back-office scales. Without it,
 * every content type costs its own hand-written dialog. With it, a new model
 * becomes a list of column keys and nothing else.
 *
 * The keys are the types `/dataset/metadatas` generates (`char`, `many2one`,
 * `many2many`…), next to the names an older generator gave the same fields.
 * Anything unmapped falls back to a plain text input rather than throwing: an
 * unknown type must degrade to something editable, never break the screen.
 */
export const FIELD_WIDGETS = {
    char: 'text',
    string: 'text',
    text: 'textarea',
    email: 'text',
    url: 'text',
    u_r_l: 'text',
    password: 'text',
    integer: 'number',
    small_integer: 'number',
    big_integer: 'number',
    biginteger: 'number',
    float: 'number',
    decimal: 'number',
    boolean: 'switch',
    date: 'date',
    datetime: 'date',
    date_time: 'date',
    choice: 'choice',
    char_choice: 'choice',
    many2one: 'relation',
    foreignkey: 'relation',
    one2one: 'relation',
    onetoone: 'relation',
    many2many: 'relations',
    manytomany: 'relations',
    json: 'textarea',
    file: 'file',
    image: 'file',
};

/** Fields the console never edits, whatever the model. */
const HIDDEN_FIELDS = new Set(['id', 'created_at', 'updated_at', 'created_by', 'updated_by']);

/** A long text deserves the full width of the form rather than a half column. */
const FULL_WIDTH_WIDGETS = new Set(['textarea', 'file', 'relations']);

export function resolveWidget(field) {
    if (field.choices && Object.keys(field.choices).length > 0) {
        return 'choice';
    }

    return FIELD_WIDGETS[String(field.type || '').toLowerCase()] || 'text';
}

const idOf = (item) => (item && typeof item === 'object' && 'id' in item ? item.id : item);

/** The value a form holds for a field: a relation by its id, a list of them by theirs. */
const valueOf = (raw) => (Array.isArray(raw) ? raw.map(idOf) : (idOf(raw) ?? null));

/**
 * Builds an editable form from a model's server metadata.
 *
 * Where `useApiForm` writes the payload it is handed, this one derives the
 * fields themselves: what the model declares is what the form edits.
 *
 * `metadataStore.getMetadata()` is **async** — it fetches `/dataset/metadatas`
 * on first use. Reading it synchronously inside a computed yields a Promise,
 * which is silently falsy against `?.fields` and leaves the form with no fields
 * at all. Hence the ref and the explicit load.
 *
 * @param {string|object} model Model name as `/dataset/metadatas` reports it, or
 *   the api model that reads and writes it: an application's own, with its
 *   prefix and its actions, rather than a generic one
 * @param {Object} options
 * @param {string} [options.prefix] API prefix, `/console` for the console, for a model given by its name
 * @param {Array<string>} [options.fields] Field order; defaults to metadata order
 * @param {Array<string>} [options.exclude] Extra fields to leave out
 * @param {Object} [options.defaults] Values a new record starts with — how a
 *   nested editor tells the form which parent it is creating under. A field
 *   left empty takes its declared default on the server
 * @param {Array<string>} [options.select] The fields a record is read with, when
 *   the form shows more than it edits: a relation's name, a date it only displays
 */
export function useApiModelForm(model, options = {}) {
    const metadataStore = useMetadataStore();
    const service = typeof model === 'string' ? useApiModel(model, { prefix: options.prefix }) : model;
    const modelName = service.modelName;

    const record = ref(null);
    // The defaults from the first render: a screen reads its values before the metadata and the record arrive.
    const values = reactive(
        Object.fromEntries(Object.entries(options.defaults || {}).map(([name, raw]) => [name, valueOf(raw)]))
    );
    const errors = ref({});
    const alerts = ref([]);
    const formatted = ref(null);
    const status = ref('idle');
    const error = ref(null);
    const metadata = ref(null);

    const loadMetadata = async () => {
        metadata.value = await metadataStore.getMetadata(modelName);

        return metadata.value;
    };

    const fields = computed(() => {
        const meta = metadata.value;

        if (!meta?.fields) {
            return [];
        }

        const excluded = new Set([...HIDDEN_FIELDS, ...(options.exclude || [])]);
        const names = options.fields || Object.keys(meta.fields);

        return names
            .filter((name) => !excluded.has(name) && meta.fields[name])
            .map((name) => {
                const field = meta.fields[name];
                const widget = resolveWidget(field);

                return {
                    name,
                    label: field.label || name,
                    widget,
                    required: field.required === true,
                    readonly: field.readonly === true,
                    choices: field.choices || null,
                    default: field.default ?? null,
                    target: field.target || null,
                    fullWidth: FULL_WIDTH_WIDGETS.has(widget),
                    meta: field,
                };
            });
    });

    const seed = (source = null) => {
        for (const key of Object.keys(values)) {
            delete values[key];
        }

        const defaults = options.defaults || {};

        for (const field of fields.value) {
            const raw = source ? source[field.name] : defaults[field.name];

            values[field.name] = valueOf(raw);
        }
    };

    const clearErrors = () => {
        errors.value = {};
        alerts.value = [];
        formatted.value = null;
    };

    /**
     * Holds why a save was refused ({@link formatApiError}): a message under the field of the form it is about,
     * by its path; the others, and the messages about no field, in `alerts`, a field named by its label.
     */
    const hold = (caught) => {
        const refusal = formatApiError(caught, { fields: metadata.value?.fields });
        const shown = new Set(fields.value.map((field) => field.name));
        const byField = {};
        const others = [...refusal.messages];

        for (const one of refusal.fieldErrors) {
            if (shown.has(one.field.split(/[.[]/)[0])) {
                byField[one.field] ??= one.message;
            } else {
                others.push(one.described);
            }
        }

        errors.value = byField;
        alerts.value = others;
        formatted.value = refusal;
    };

    const reset = (source = null) => {
        record.value = source;
        clearErrors();
        seed(source);
    };

    // The field list only exists once the metadata has landed, so re-seed when it
    // does rather than leaving an empty form on screen.
    watch(fields, () => seed(record.value));

    /**
     * A record whose translatable fields hold their translations keyed by locale, so the form edits each locale and
     * saves them back as they are: a read gives the text of the locale of the request only. Read only when the form
     * edits such a field.
     */
    const withTranslations = async (id, data) => {
        const names = fields.value.filter((field) => field.meta?.translatable).map((field) => field.name);

        if (!data || names.length === 0 || typeof service.translations !== 'function') {
            return data;
        }

        const response = await service.translations(id);
        const translations = response?.data ?? response ?? {};

        return { ...data, ...Object.fromEntries(names.map((name) => [name, { ...translations[name] }])) };
    };

    const load = async (id) => {
        status.value = 'loading';
        error.value = null;

        try {
            await loadMetadata();
            const response = options.select ? await service.get(id, { fields: options.select }) : await service.get(id);

            reset(await withTranslations(id, response?.data ?? response));
            status.value = 'success';
        } catch (caught) {
            error.value = caught;
            status.value = 'error';
        }

        return record.value;
    };

    const start = async () => {
        status.value = 'loading';
        error.value = null;

        try {
            await loadMetadata();
            reset(null);
            status.value = 'success';
        } catch (caught) {
            error.value = caught;
            status.value = 'error';
        }
    };

    /**
     * Creates the record, or updates it once it has an id.
     *
     * @param {Object} [shaped] What is sent, when the form shapes it itself: a
     *   value converted, or left out on purpose. The editable fields as they are
     *   otherwise
     */
    const save = async (shaped = null) => {
        status.value = 'loading';
        error.value = null;
        clearErrors();

        const payload = shaped ?? {};

        if (!shaped) {
            for (const field of fields.value) {
                if (!field.readonly) {
                    payload[field.name] = values[field.name];
                }
            }
        }

        try {
            const response = record.value?.id
                ? await service.update(record.value.id, payload)
                : await service.create(payload);
            const saved = response?.data ?? response;

            reset(saved);
            status.value = 'success';

            return saved;
        } catch (caught) {
            hold(caught);
            error.value = caught;
            status.value = 'error';

            throw caught;
        }
    };

    return { record, values, fields, errors, alerts, formatted, status, error, metadata, load, start, save, reset };
}
