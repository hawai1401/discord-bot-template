import {
  SlashCommandBuilder,
  InteractionContextType,
  ApplicationIntegrationType,
  SlashCommandSubcommandBuilder,
  PermissionFlagsBits,
} from 'discord.js';
import type { ManagerSlashCommand } from '@/types';
import {
  infoShard,
  killShard,
  listShards,
  restartShard,
  startShard,
} from '@/services/manager/shard.service';

const data: ManagerSlashCommand['data'] = new SlashCommandBuilder()
  .setName('shard')
  .setDescription('Manager the shards')
  .addSubcommand(
    new SlashCommandSubcommandBuilder()
      .setName('start')
      .setDescription('start a shard.')
      .addNumberOption((option) =>
        option
          .setName('shard')
          .setDescription('The shard to start.')
          .setRequired(true)
          .setMinValue(1),
      ),
  )
  .addSubcommand(
    new SlashCommandSubcommandBuilder()
      .setName('restart')
      .setDescription('Restart a shard.')
      .addNumberOption((option) =>
        option
          .setName('shard')
          .setDescription('The shard to restart.')
          .setRequired(true)
          .setMinValue(1),
      ),
  )
  .addSubcommand(
    new SlashCommandSubcommandBuilder()
      .setName('kill')
      .setDescription('Kill a shard.')
      .addNumberOption((option) =>
        option
          .setName('shard')
          .setDescription('The shard to kill.')
          .setRequired(true)
          .setMinValue(1),
      ),
  )
  .addSubcommand(
    new SlashCommandSubcommandBuilder()
      .setName('info')
      .setDescription('Get data about a shard.')
      .addNumberOption((option) =>
        option
          .setName('shard')
          .setDescription('The shard you want to get data.')
          .setRequired(true)
          .setMinValue(1),
      ),
  )
  .addSubcommand(
    new SlashCommandSubcommandBuilder()
      .setName('list')
      .setDescription('List shards.'),
  )
  .setContexts([
    InteractionContextType.BotDM,
    InteractionContextType.Guild,
    InteractionContextType.PrivateChannel,
  ])
  .setIntegrationTypes([
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  ])
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

const execute: ManagerSlashCommand['execute'] = async (client, interaction) => {
  const subCommand = interaction.options.getSubcommand() as
    | 'start'
    | 'restart'
    | 'kill'
    | 'info'
    | 'list';

  switch (subCommand) {
    case 'start':
      return await interaction.editReply(
        await startShard(client, {
          shardNumber: interaction.options.getNumber('shard', true),
        }),
      );

    case 'restart':
      return await interaction.editReply(
        await restartShard(client, {
          shardNumber: interaction.options.getNumber('shard', true),
        }),
      );

    case 'kill':
      return await interaction.editReply(
        await killShard(client, {
          shardNumber: interaction.options.getNumber('shard', true),
        }),
      );

    case 'info':
      return await interaction.editReply(
        await infoShard(client, {
          shardNumber: interaction.options.getNumber('shard', true),
        }),
      );

    case 'list':
      return await interaction.editReply(await listShards(client, null));

    default:
      break;
  }
};

export default {
  data,
  execute,
} satisfies ManagerSlashCommand;
