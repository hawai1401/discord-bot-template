import { ActivityType, Message, MessageFlags, TextChannel } from 'discord.js';
import config from '@/config.json';
import { error, log } from '@/logger';
import type { ManagerEvent } from '@/types';
import { setupAntiCrash } from '@/utils/setupAntiCrash';
import { slashCommandsHandler } from '@/handlers/managerHandlers';
import { ContainerBuilder } from '@/classes/builders';
import { infoShard } from '@/services/manager/shard.service';
import { TextDisplayBuilder } from '@/classes/builders/buildersV2';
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

  setupAntiCrash(client);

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
            `### ${config.emojis.success} - Shard ${shard.id + 1} spawned successfully !`,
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

  const result = await slashCommandsHandler(client).catch((e) => {
    error('slash command', e);
    return { name: 'slash command', loaded: 0, failed: 1 };
  });

  log(
    'manager',
    `Interactions loaded: ${result.loaded} ${result.name}${result.loaded > 1 ? 's' : ''}.${result.failed > 0 ? ` (${result.failed} failures)` : ''}`,
  );
  log('manager', 'Manager is ready !');
};

export default {
  data,
  execute,
} satisfies ManagerEvent<'clientReady'>;
