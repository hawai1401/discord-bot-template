import { ContainerBuilder } from '@/classes/builders';
import { TemplateContainerBuilder } from '@/providers/template.provider';
import type { ManagerCommandService } from '@/types';
import { MessageFlags } from 'discord.js';
import config from '@/config.json';
import ms from 'ms';

export const startShard: ManagerCommandService<
  { shardNumber: number },
  { flags: MessageFlags.IsComponentsV2; components: [TemplateContainerBuilder] }
> = async (client, { shardNumber }) => {
  const shard = client.shardingManager!.shards.get(shardNumber - 1);

  if (!shard)
    return {
      flags: MessageFlags.IsComponentsV2,
      components: [TemplateContainerBuilder.error('Invalid shard !')],
    };

  const spawnedShard = await shard.spawn().catch(() => null);

  return {
    flags: MessageFlags.IsComponentsV2,
    components: [
      spawnedShard
        ? TemplateContainerBuilder.success('Started shard with success !')
        : TemplateContainerBuilder.error(
            `Shard n°${shardNumber} is already online !`,
          ),
    ],
  };
};

export const restartShard: ManagerCommandService<
  { shardNumber: number },
  { flags: MessageFlags.IsComponentsV2; components: [TemplateContainerBuilder] }
> = async (client, { shardNumber }) => {
  const shard = client.shardingManager!.shards.get(shardNumber - 1);

  if (!shard)
    return {
      flags: MessageFlags.IsComponentsV2,
      components: [TemplateContainerBuilder.error('Invalid shard !')],
    };

  await shard.respawn();

  return {
    flags: MessageFlags.IsComponentsV2,
    components: [
      TemplateContainerBuilder.success('Restarted shard with success !'),
    ],
  };
};

export const killShard: ManagerCommandService<
  { shardNumber: number },
  { flags: MessageFlags.IsComponentsV2; components: [TemplateContainerBuilder] }
> = async (client, { shardNumber }) => {
  const shard = client.shardingManager!.shards.get(shardNumber - 1);

  if (!shard)
    return {
      flags: MessageFlags.IsComponentsV2,
      components: [TemplateContainerBuilder.error('Invalid shard !')],
    };

  shard.kill();

  return {
    flags: MessageFlags.IsComponentsV2,
    components: [
      TemplateContainerBuilder.success('Killed shard with success !'),
    ],
  };
};

export const listShards: ManagerCommandService<
  null,
  { flags: MessageFlags.IsComponentsV2; components: [TemplateContainerBuilder] }
> = async (client) => {
  const container = new ContainerBuilder('neutral')
    .addTexts(`### ${config.emojis.database} - Shard's list`)
    .addSeparators({ size: 'Large' });

  for (const shard of client.shardingManager!.shards.toJSON()) {
    try {
      const {
        guildsCount,
        usersCount,
        channelsCount,
        uptime,
        ping,
        cpu,
        ram,
        ready,
      } = await client.shardingManager!.broadcastEval(
        async (client) => {
          const { default: pidusage } = await import('pidusage');
          const { cpu, memory } = await pidusage(process.pid);

          return {
            guildsCount: client.guilds.cache.size,
            usersCount: client.users.cache.size,
            channelsCount: client.channels.cache.size,
            uptime: client.uptime,
            ping: client.ws.ping,
            cpu: cpu.toFixed(2),
            ram: (memory / 1024 / 1024).toFixed(2),
            ready: client.isReady(),
          };
        },
        { shard: shard.id },
      );

      container
        .addTexts(
          `### Shard n°${shard.id + 1} - ${ready ? 'Online' : 'Starting'}\n>>> **Guilds' count :** ${guildsCount}\n**Users' count :** ${usersCount}\n**Channels' count :** ${channelsCount}\n\n**Uptime :** ${uptime ? ms(uptime, { long: true }) : '/'}\n**Ping :** ${ping} ms\n**Cpu usage :** ${cpu}%\n**Ram usage :** ${ram} Mb`,
        )
        .addSeparators({ size: 'Small' });
    } catch {
      container
        .addTexts(`### Shard n°${shard.id + 1} - Offline`)
        .addSeparators({ size: 'Small' });
    }
  }

  return {
    flags: MessageFlags.IsComponentsV2,
    components: [container.popComponents()],
  };
};

export const infoShard: ManagerCommandService<
  { shardNumber: number },
  { flags: MessageFlags.IsComponentsV2; components: [TemplateContainerBuilder] }
> = async (client, { shardNumber }) => {
  const shard = client.shardingManager!.shards.get(shardNumber - 1);

  if (!shard)
    return {
      flags: MessageFlags.IsComponentsV2,
      components: [TemplateContainerBuilder.error('Invalid shard !')],
    };

  try {
    const {
      guildsCount,
      usersCount,
      channelsCount,
      uptime,
      ping,
      cpu,
      ram,
      ready,
    } = await client.shardingManager!.broadcastEval(
      async (client) => {
        const { default: pidusage } = await import('pidusage');
        const { cpu, memory } = await pidusage(process.pid);

        return {
          guildsCount: client.guilds.cache.size,
          usersCount: client.users.cache.size,
          channelsCount: client.channels.cache.size,
          uptime: client.uptime,
          ping: client.ws.ping,
          cpu: cpu.toFixed(2),
          ram: (memory / 1024 / 1024).toFixed(2),
          ready: client.isReady(),
        };
      },
      { shard: shard.id },
    );

    return {
      flags: MessageFlags.IsComponentsV2,
      components: [
        new ContainerBuilder(ready ? 'success' : 'warn')
          .addTexts(
            `### Shard n°${shard.id + 1} - ${!uptime ? 'Offline' : ready ? 'Online' : 'Starting'}`,
          )
          .addSeparators({ size: 'Large' })
          .addTexts(
            `>>> **Guilds' count :** ${guildsCount}\n**Users' count :** ${usersCount}\n**Channels' count :** ${channelsCount}\n\n**Uptime :** ${uptime ? ms(uptime, { long: true }) : '/'}\n**Ping :** ${ping} ms\n**Cpu usage :** ${cpu}%\n**Ram usage :** ${ram} Mb`,
          ),
      ],
    };
  } catch {
    return {
      flags: MessageFlags.IsComponentsV2,
      components: [
        TemplateContainerBuilder.error(
          `### Shard n°${shard.id + 1} is offline !`,
        ),
      ],
    };
  }
};
