import { interactionLog } from '@/logger';
import { MessageFlags } from 'discord.js';
import type { ManagerEvent } from '@/types';

const data: ManagerEvent<'interactionCreate'>['data'] = {
  event: 'interactionCreate',
  name: 'Slash Commands',
};

const execute: ManagerEvent<'interactionCreate'>['execute'] = async (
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

  await command.execute(client, interaction);
};

export default {
  data,
  execute,
} satisfies ManagerEvent<'interactionCreate'>;
