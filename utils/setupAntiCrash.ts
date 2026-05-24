import { error, warn } from '@/logger';
import { EmbedBuilder, type Client, type TextChannel } from 'discord.js';
import config from '@/config.json';

export function setupAntiCrashChannel(
  client: Client,
  crashChannel: TextChannel,
) {
  const baseEmbedData = new EmbedBuilder()
    .setFooter({ text: `Shard : ${client.shard?.ids[0] ?? 'unknown'}` })
    .setTimestamp()
    .toJSON();
  const baseErrorEmbedData = new EmbedBuilder(baseEmbedData)
    .setColor(config.embed.error)
    .toJSON();
  const baseWarnEmbedData = new EmbedBuilder(baseEmbedData)
    .setColor(config.embed.warn)
    .toJSON();

  process.on('uncaughtException', async (err, origin) => {
    error('anti-crash', err);

    crashChannel.send({
      embeds: [
        new EmbedBuilder(baseErrorEmbedData)
          .setTitle(`[ ANTI-CRASH ] - ${origin}`)
          .setDescription(
            '```js\n' + (err.stack || err.toString()).slice(0, 4000) + '```',
          ),
      ],
    });
  });

  process.on('uncaughtExceptionMonitor', async (err, origin) => {
    error('anti-crash', err);

    crashChannel.send({
      embeds: [
        new EmbedBuilder(baseErrorEmbedData)
          .setTitle(`[ ANTI-CRASH ] - ${origin}`)
          .setDescription(
            '```js\n' + (err.stack || err.toString()).slice(0, 4000) + '```',
          ),
      ],
    });
  });

  process.on('unhandledRejection', async (err) => {
    error('anti-crash', err);

    const embed = new EmbedBuilder(baseErrorEmbedData).setTitle(
      '[ ANTI-CRASH ] - unhandledRejection',
    );

    if (err instanceof Error)
      embed.setFields(
        { name: 'Message', value: `\`\`\`js\n${err.message}\`\`\`` },
        {
          name: 'Stack',
          value: `\`\`\`js\n${(err.stack || '').slice(0, 1000)}\`\`\``,
        },
      );
    else embed.setDescription('```js\n' + String(err).slice(0, 4000) + '```');

    crashChannel.send({ embeds: [embed] });
  });

  client.on('error', async (err) => {
    error('anti-crash', err);

    crashChannel.send({
      embeds: [
        new EmbedBuilder(baseErrorEmbedData)
          .setTitle('[ ANTI-CRASH ] - Bot')
          .setFields(
            { name: 'Message', value: `\`\`\`js\n${err.message}\`\`\`` },
            {
              name: 'Stack',
              value: `\`\`\`js\n${(err.stack || '').slice(0, 1000)}\`\`\``,
            },
          ),
      ],
    });
  });

  client.on('warn', async (warning) => {
    warn('bot', warning);

    crashChannel.send({
      embeds: [
        new EmbedBuilder(baseWarnEmbedData)
          .setTitle('[ WARN ] - Bot')
          .setFields({ name: 'Message', value: `\`\`\`js\n${warning}\`\`\`` }),
      ],
    });
  });

  process.on('warning', async (warning) => {
    warn('process', warning);

    crashChannel.send({
      embeds: [
        new EmbedBuilder(baseWarnEmbedData)
          .setTitle(`[ WARN ] - ${warning.name}`)
          .setFields({ name: 'Message', value: `\`\`\`js\n${warning}\`\`\`` }),
      ],
    });
  });
}
