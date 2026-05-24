import { ActivityType, Message, MessageFlags, TextChannel } from 'discord.js';
import config from '@/config.json';
import { error } from '@/logger';
import type { ManagerEvent } from '@/types';
import { setupAntiCrashChannel } from '@/utils/setupAntiCrash';
import { slashCommandsHandler } from '@/handlers/managerHandlers';
import { ContainerBuilder } from '@/class/builders';
import { infoShard } from '@/services/manager/shard.service';
import { TextDisplayBuilder } from '@/class/builders/buildersV2';
import { TemplateContainerBuilder } from '@/providers/template.provider';

const data: ManagerEvent<'clientReady'>['data'] = {
  event: 'clientReady',
  name: 'Start',
  once: true,
};

const execute: ManagerEvent<'clientReady'>['execute'] = async (client) => {
  client.user.setPresence({
    status: 'dnd',
    activities: [
      {
        name: 'Starting...',
        type: ActivityType.Custom,
      },
    ],
  });

  const crashChannel = (await client.channels.fetch(
    config.anti_crash_channel_id,
  )) as TextChannel;

  setupAntiCrashChannel(client, crashChannel);

  const infoChannel = (await client.channels.fetch(
    config.manager.info_channel_id,
  )) as TextChannel;

  client.shardingManager!.on('shardCreate', (shard) => {
    // shard.removeAllListeners();

    let message: Message<true> | null = null;

    shard.on('spawn', async () => {
      message = await infoChannel.send({
        flags: MessageFlags.IsComponentsV2,
        components: [
          new ContainerBuilder('neutral').addTexts(
            `${config.manager.emojis.loading} - Spawning shard ${shard.id + 1}...`,
          ),
        ],
      });
    });
    shard.on('ready', async () => {
      const { flags, components } = await infoShard(client, {
        shardNumber: shard.id + 1,
      });

      components[0]
        .setColor('success')
        .spliceComponents(
          0,
          1,
          new TextDisplayBuilder(
            `### ${config.emojis.success} - Shard ${shard.id + 1} spawned with success !`,
          ),
        );

      if (message) await message.edit({ flags, components });
      else await infoChannel.send({ flags, components });
    });

    shard.on('error', async (err) => {
      error(`shard ${shard.id + 1}`, err);
      await infoChannel.send({
        flags: MessageFlags.IsComponentsV2,
        components: [
          TemplateContainerBuilder.error(
            `An error occurred on shard ${shard.id + 1} !`,
          )
            .addSeparators({ size: 'Small' })
            .addTexts(`>>> ${err.message}`),
        ],
      });
    });
    shard.on('death', async () => {
      await infoChannel.send({
        flags: MessageFlags.IsComponentsV2,
        components: [
          TemplateContainerBuilder.error(`Shard ${shard.id + 1} just died !`),
        ],
      });
    });
    shard.on('disconnect', async () => {
      await infoChannel.send({
        flags: MessageFlags.IsComponentsV2,
        components: [
          TemplateContainerBuilder.error(
            `Shard ${shard.id + 1} has been disconnected !`,
          ),
        ],
      });
    });
    shard.on('reconnecting', async () => {
      await infoChannel.send({
        flags: MessageFlags.IsComponentsV2,
        components: [
          TemplateContainerBuilder.warn(
            `Shard ${shard.id + 1} is reconnecting !`,
          ),
        ],
      });
    });
    shard.on('resume', async () => {
      await infoChannel.send({
        flags: MessageFlags.IsComponentsV2,
        components: [
          TemplateContainerBuilder.success(`Shard ${shard.id + 1} resumed !`),
        ],
      });
    });
  });

  await client.shardingManager!.spawn();

  client.user.setPresence({
    activities: [
      {
        name: client.user.displayName,
        type: ActivityType.Streaming,
        url: 'https://twitch.tv/hawai1401',
      },
    ],
  });

  await slashCommandsHandler(client).catch((e) => error('slash command', e));
};

export default {
  data,
  execute,
} satisfies ManagerEvent<'clientReady'>;
