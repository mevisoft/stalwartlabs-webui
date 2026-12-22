/*
 * SPDX-FileCopyrightText: 2026 LuisML
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import i18n from '@/i18n';
import type { Schema } from '@/types/schema';

interface Dictionary {
  strings: Record<string, string>;
  overrides: Record<string, Record<string, string>>;
}

const TEXT_KEYS = new Set([
  'title',
  'subtitle',
  'label',
  'explanation',
  'description',
  'singularName',
  'pluralName',
  'keyLabel',
  'valueLabel',
  'placeholder',
]);

/** Values sent back to the server, never shown as labels. */
const DATA_KEYS = new Set(['defaults', 'filtersStatic']);

const SECTIONS = ['objects', 'schemas', 'fields', 'forms', 'lists', 'enums'] as const;

export function applyDictionary(schema: Schema, { strings, overrides }: Dictionary): Schema {
  function walk(node: unknown, own: Record<string, string> | undefined, textKeys: Set<string>): unknown {
    if (Array.isArray(node)) return node.map((item) => walk(item, own, textKeys));
    if (node === null || typeof node !== 'object') return node;
    const isAction = 'type' in node && node.type === 'setProperty';
    return Object.fromEntries(
      Object.entries(node).map(([key, value]) => {
        if (DATA_KEYS.has(key) || (isAction && key === 'properties')) return [key, value];
        if (typeof value !== 'string') return [key, walk(value, own, textKeys)];
        return [key, textKeys.has(key) ? (own?.[value] ?? strings[value] ?? value) : value];
      }),
    );
  }

  const translated: Record<string, unknown> = { ...schema };
  for (const section of SECTIONS) {
    translated[section] = Object.fromEntries(
      Object.entries(schema[section]).map(([name, value]) => [
        name,
        walk(value, overrides[`${section}/${name}`], TEXT_KEYS),
      ]),
    );
  }
  // A section keeps its name, which is part of the URLs, and gets a label instead.
  translated.layouts = schema.layouts.map((layout) => ({
    ...layout,
    label: strings[layout.name] ?? layout.name,
    items: walk(layout.items, undefined, new Set(['name'])),
  }));
  return translated as unknown as Schema;
}

/** The server sends menus and form labels in English only; translate them when the interface is in Spanish. */
export async function translateSchema(schema: Schema): Promise<Schema> {
  if (i18n.resolvedLanguage !== 'es') return schema;
  const { default: dictionary } = await import('./schema.es.json');
  return applyDictionary(schema, dictionary as unknown as Dictionary);
}
