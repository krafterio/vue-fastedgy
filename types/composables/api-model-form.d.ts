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
export declare const FIELD_WIDGETS: {
    char: string;
    string: string;
    text: string;
    email: string;
    url: string;
    u_r_l: string;
    password: string;
    integer: string;
    small_integer: string;
    big_integer: string;
    biginteger: string;
    float: string;
    decimal: string;
    boolean: string;
    date: string;
    datetime: string;
    date_time: string;
    choice: string;
    char_choice: string;
    many2one: string;
    foreignkey: string;
    one2one: string;
    onetoone: string;
    many2many: string;
    manytomany: string;
    json: string;
    file: string;
    image: string;
};
export declare function resolveWidget(field: any): any;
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
export declare function useApiModelForm(model: string | object, options?: {
    prefix?: string;
    fields?: Array<string>;
    exclude?: Array<string>;
    defaults?: any;
    select?: Array<string>;
}): {
    record: import("vue").Ref<null, null>;
    values: {
        [k: string]: any;
    };
    fields: import("vue").ComputedRef<{
        name: string;
        label: any;
        widget: any;
        required: boolean;
        readonly: boolean;
        choices: any;
        default: any;
        target: any;
        fullWidth: boolean;
        meta: any;
    }[]>;
    errors: import("vue").Ref<{}, {}>;
    alerts: import("vue").Ref<never[], never[]>;
    formatted: import("vue").Ref<null, null>;
    status: import("vue").Ref<string, string>;
    error: import("vue").Ref<null, null>;
    metadata: import("vue").Ref<null, null>;
    load: (id: any) => Promise<null>;
    start: () => Promise<void>;
    save: (shaped?: any) => Promise<any>;
    reset: (source?: null) => void;
};
//# sourceMappingURL=api-model-form.d.ts.map