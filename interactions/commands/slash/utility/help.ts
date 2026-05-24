import {
  SlashCommandBuilder,
  InteractionContextType,
  ApplicationIntegrationType,
} from 'discord.js';
import type { BotSlashCommand } from '@/types';
import { getHomeContainer } from '@/services/utility/help.service';

const data: BotSlashCommand['data'] = new SlashCommandBuilder()
  .setName('help')
  .setNameLocalizations({ fr: 'aide' })
  .setDescription("List all the bot's commands.")
  .setDescriptionLocalizations({
    fr: 'Lister toutes les commandes du bot.',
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
  await interaction.editReply(
    await getHomeContainer(client, locale, { user: interaction.user }),
  );
};

export default {
  data,
  execute,
} satisfies BotSlashCommand;
