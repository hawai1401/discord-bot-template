import { log, warn } from '@/logger';
import type { OptionalValue, Partial } from '@/types';
import i18next from 'i18next';
import fr from '@/locales/fr';
import config from '@/config.json';
import { EmbedBuilder } from 'discord.js';
import type { Locale } from '@/prisma/generated/enums';

export const FALLBACK_LOCALE: Locale = 'fr';

export async function init() {
  log('i18n', 'Déploiement en cours...');

  i18next.once('initialized', (options) => {
    log('i18n', `${Object.keys(options.resources!).length} langues chargées`);
  });

  await i18next.init({
    resources: {
      fr: {
        translation: fr,
      },
    },
    interpolation: { escapeValue: false },
  });

  log('i18n', 'Succès !');
}

export function t({
  key,
  lng,
  vars,
}: {
  key: string;
  lng: Locale;
  vars?: Record<string, unknown> & { unsafeMode?: false };
}): string;
export function t({
  key,
  lng,
  vars,
}: {
  key: string;
  lng: Locale;
  vars?: Record<string, unknown> & { unsafeMode?: true };
}): string | undefined;
export function t({
  key,
  lng,
  vars,
}: {
  key: string;
  lng: Locale;
  vars?: Record<string, unknown> & { unsafeMode?: boolean };
}) {
  const translationVars = { emojis: config.emojis, ...vars };
  const translation = i18next.t(key, { lng, ...translationVars }) as
    | string
    | object
    | undefined;

  if (vars?.unsafeMode) return translation;

  if (
    !translation ||
    key === translation ||
    (typeof translation === 'string' &&
      translation?.endsWith('returned an object instead of string.'))
  ) {
    if (translation?.endsWith('returned an object instead of string.'))
      warn('i18n', `Key '${key}' is a translations group.`);
    else warn('i18n', `Key '${key}' doesn't have a translation in '${lng}'`);

    const fallbackTranslation = i18next.t(key, {
      lng: FALLBACK_LOCALE,
      ...translationVars,
    }) as string | undefined;

    if (
      !fallbackTranslation ||
      key === fallbackTranslation ||
      fallbackTranslation?.endsWith('returned an object instead of string.')
    )
      throw new Error(`Key '${key}' doesn't have a fallback translation`);

    return fallbackTranslation;
  }

  return translation;
}

export type I18nEmbed = Partial<{
  title: OptionalValue<string>;
  description: OptionalValue<string>;
  fields: OptionalValue<
    {
      name: string;
      value: string;
    }[]
  >;
  image: OptionalValue<string>;
  footer: OptionalValue<{
    text: string;
    iconURL: string;
  }>;
}>;

export function parseEmbed(
  {
    key,
    lng,
    vars,
  }: { key: string; lng: Locale; vars?: Record<string, unknown> },
  baseEmbedBuilder: EmbedBuilder,
) {
  const i18nEmbed = t({
    key,
    lng,
    vars: { ...vars, returnObjects: true },
  }) as I18nEmbed;

  const embedBuilder = baseEmbedBuilder;

  if (i18nEmbed?.title) embedBuilder.setTitle(i18nEmbed.title);
  if (i18nEmbed?.description)
    embedBuilder.setDescription(i18nEmbed.description);
  if (i18nEmbed?.fields) embedBuilder.setFields(i18nEmbed.fields);
  if (i18nEmbed?.image) embedBuilder.setImage(i18nEmbed.image);
  if (i18nEmbed?.footer) embedBuilder.setFooter(i18nEmbed.footer);

  return embedBuilder;
}
