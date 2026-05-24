import type { BotEvent } from '@/types';
import { FALLBACK_LOCALE } from '@/providers/i18n.provider';
import { interactionLog } from '@/logger';
import type { Locale } from '@/prisma/generated/enums';

const data: BotEvent<'interactionCreate'>['data'] = {
  event: 'interactionCreate',
  name: 'Component Interaction',
};

const execute: BotEvent<'interactionCreate'>['execute'] = async (
  client,
  interaction,
) => {
  if (!interaction.isAutocomplete()) return;

  const locale: Locale =
    (interaction.guildId
      ? await client.guilds.locales.fetch(interaction.guildId)
      : null) ??
    // @ts-expect-error Can't type the proprety to match Locale keys
    Locale?.[interaction.guild?.preferredLocale ?? interaction.locale] ??
    FALLBACK_LOCALE;

  const autocomplete = client.autocompletes.get(interaction.commandName);

  if (!autocomplete) return;

  interactionLog({
    type: 'autocomplete',
    name: interaction.options.getSubcommand()
      ? `${interaction.commandName} ${interaction.options.getSubcommand()}`
      : interaction.commandName,
    user: interaction.user,
    guild: interaction.guild,
  });

  await autocomplete.execute(client, locale, interaction);
};

export default {
  data,
  execute,
} satisfies BotEvent<'interactionCreate'>;
