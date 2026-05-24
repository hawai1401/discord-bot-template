import {
  SlashCommandBuilder,
  InteractionContextType,
  ApplicationIntegrationType,
} from 'discord.js';
import type { BotSlashCommand } from '@/types';
import { getPingData } from '@/services/utility/ping.service';

const data: BotSlashCommand['data'] = new SlashCommandBuilder()
  .setName('ping')
  .setNameLocalizations({ fr: 'latence' })
  .setDescription(
    "See the latency of the bot, the database and the discord's api.",
  )
  .setDescriptionLocalizations({
    fr: "Voir la latence du bot, de la base de données et de l'API de discord.",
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
    await getPingData(client, locale, {
      user: interaction.user,
      guildId: interaction.guildId,
    }),
  );
};

export default {
  data,
  execute,
} satisfies BotSlashCommand;
