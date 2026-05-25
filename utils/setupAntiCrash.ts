import { error, warn } from '@/logger';
import { EmbedBuilder, WebhookClient } from 'discord.js';
import config from '@/config.json';
import { BotClient, type ManagerClient } from '@/types';

export function setupAntiCrash(
  client: BotClient | ManagerClient,
  shardId?: number,
) {
  const webhookUrl =
    client instanceof BotClient
      ? process.env.CLIENT_ANTI_CRASH_WEBHOOK_URL
      : process.env.MANAGER_ANTI_CRASH_WEBHOOK_URL;

  const webhook = new WebhookClient({ url: webhookUrl });

  const baseEmbedData = new EmbedBuilder()
    .setFooter({ text: `Shard : ${shardId ?? 'unknown'}` })
    .setTimestamp();

  const sendError = async (title: string, err: unknown, origin?: string) => {
    const embed = new EmbedBuilder(baseEmbedData.data)
      .setColor(config.embed.error)
      .setTitle(`[ ANTI-CRASH ] - ${title}`)
      .setDescription(
        '```js\n' +
          (typeof err === 'object' &&
          err &&
          'stack' in err &&
          typeof err.stack === 'string'
            ? err.stack
            : err?.toString() || 'Unknown Error'
          ).slice(0, 4000) +
          '```',
      );

    if (origin) embed.addFields({ name: 'Origin', value: origin });

    try {
      await webhook.send({ embeds: [embed] });
    } catch (e) {
      error('anti crash webhook', e);
    }
  };

  const sendWarning = async (warning: string | Error) => {
    const embed = new EmbedBuilder(baseEmbedData.data).setColor(
      config.embed.warn,
    );

    if (warning instanceof Error)
      embed
        .setTitle(`[ WARNING ] - ${warning.name}`)
        .setDescription('```js\n' + warning.message + '```');
    else
      embed.setTitle(`[ WARNING ]`).setDescription('```js\n' + warning + '```');

    webhook.send({ embeds: [embed] }).catch(() => {});
  };

  process.on('uncaughtException', async (err, origin) => {
    error('anti crash process', err);
    await sendError('uncaughtException', err, origin);
  });
  process.on('uncaughtExceptionMonitor', async (err, origin) => {
    error('anti crash process', err);
    await sendError('uncaughtExceptionMonitor', err, origin);
  });
  process.on('unhandledRejection', async (reason) => {
    error('anti crash process', reason);
    await sendError('unhandledRejection', reason);
  });
  if (client instanceof BotClient)
    client.on('error', async (err) => {
      error('anti crash bot', err);
      await sendError('uncaughtException', err);
    });
  else
    client.on('error', async (err) => {
      error('anti crash manager', err);
      await sendError('uncaughtException', err);
    });

  process.on('warning', async (warning) => {
    warn('process', warning);
    await sendWarning(warning);
  });
  if (client instanceof BotClient)
    client.on('warn', async (message) => {
      error('anti crash bot', message);
      await sendWarning(message);
    });
  else
    client.on('warn', async (message) => {
      error('anti crash manager', message);
      await sendWarning(message);
    });
}
