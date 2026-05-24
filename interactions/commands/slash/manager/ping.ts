import {
  SlashCommandBuilder,
  InteractionContextType,
  ApplicationIntegrationType,
} from 'discord.js';
import type { ManagerSlashCommand } from '@/types';
import { getPingData } from '@/services/manager/ping.service';

const data: ManagerSlashCommand['data'] = new SlashCommandBuilder()
  .setName('ping')
  .setDescription(
    "See the latency of the bot, the database and the discord's api.",
  )
  .setContexts([
    InteractionContextType.BotDM,
    InteractionContextType.Guild,
    InteractionContextType.PrivateChannel,
  ])
  .setIntegrationTypes([
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  ]);

const execute: ManagerSlashCommand['execute'] = async (client, interaction) => {
  await interaction.editReply(await getPingData(client, null));
};

export default {
  data,
  execute,
} satisfies ManagerSlashCommand;
