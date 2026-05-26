import { interactionLog } from '@/logger';
import { MessageFlags } from 'discord.js';
import type { BotEvent } from '@/types';
import { FALLBACK_LOCALE } from '@/providers/i18n.provider';
import { Locale } from '@/prisma/generated/enums';

const data: BotEvent<'interactionCreate'>['data'] = {
  event: 'interactionCreate',
  name: 'Slash Commands',
};

const execute: BotEvent<'interactionCreate'>['execute'] = async (
  client,
  interaction,
) => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.slash.find(
    (command) => command.data.name === interaction.commandName,
  );
  if (!command) return;

  await interaction.deferReply({
    flags: command.ephemeral ? MessageFlags.Ephemeral : [],
  });

  interactionLog({
    type: 'slash',
    name: interaction.options.getSubcommand(false)
      ? `${interaction.commandName} ${interaction.options.getSubcommand()}`
      : interaction.commandName,
    user: interaction.user,
    guild: interaction.guild,
  });

  if (interaction.inGuild())
    await command.execute(
      client,
      await client.guilds.locales.fetch(interaction.guildId),
      interaction,
    );
  else
    await command.execute(
      client,
      (Object.values(Locale) as string[]).includes(interaction.locale)
        ? (interaction.locale as Locale)
        : FALLBACK_LOCALE,
      interaction,
    );
};

export default {
  data,
  execute,
} satisfies BotEvent<'interactionCreate'>;
