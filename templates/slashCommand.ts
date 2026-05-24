/* eslint-disable */
// @ts-nocheck

import {
  SlashCommandBuilder,
  InteractionContextType,
  ApplicationIntegrationType,
} from 'discord.js';
import type { BotSlashCommand } from '@/types';

const data: BotSlashCommand['data'] = new SlashCommandBuilder()
  .setName('')
  .setNameLocalizations({ fr: '' })
  .setDescription('')
  .setDescriptionLocalizations({
    fr: '',
  })
  .setContexts([
    InteractionContextType.BotDM,
    InteractionContextType.Guild,
    InteractionContextType.PrivateChannel,
  ])
  .setIntegrationTypes([
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  ]);

const execute: BotSlashCommand['execute'] = async (
  client,
  locale,
  interaction,
) => {
  await interaction.editReply();
};

export default {
  data,
  execute,
} satisfies BotSlashCommand;
