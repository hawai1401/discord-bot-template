import { EmbedBuilder } from 'discord.js';
import config from '@/config.json';
import type { ManagerEvent } from '@/types';

const data: ManagerEvent<'messageCreate'>['data'] = {
  event: 'messageCreate',
  name: 'Eval',
};

const execute: ManagerEvent<'messageCreate'>['execute'] = async (
  _client,
  message,
) => {
  if (
    !message.content.startsWith(String(`${config.manager.prefix}eval`)) ||
    !config.owner_id.includes(message.author.id)
  )
    return;

  try {
    const code = message.content.slice(
      String(`${config.manager.prefix}eval`).length + 1,
    );
    if (code.includes('.env'))
      throw new Error('Attempting to disclose sensitive information !');
    const result = await eval(
      `(async () => {
        const { prisma } = (await import("../../database/prisma.ts"))
      ${code}
      })()`,
    );
    const embed = new EmbedBuilder()
      .setTitle(
        `Eval command executed by ${message.author.username} (${message.author.id})`,
      )
      .setFields(
        {
          name: ':computer: - Code',
          value: `\`\`\`js\n${message.content.slice(
            String(`${config.manager.prefix}eval`).length + 1,
          )}\`\`\``,
        },
        {
          name: `${config.emojis.success} - Success`,
          value: `\`\`\`${result ? result.toString() : 'null'}\`\`\``,
        },
      )
      .setColor(config.embed.success)
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (e) {
    const embed = new EmbedBuilder()
      .setTitle(
        `Eval command executed by ${message.author.username} (${message.author.id})`,
      )
      .setFields(
        {
          name: ':computer: - Code',
          value: `\`\`\`js\n${message.content.slice(
            String(`${config.manager.prefix}eval`).length + 1,
          )}\`\`\``,
        },
        {
          name: `${config.emojis.error} - Error`,
          value: `\`\`\`${String(e)}\`\`\``,
        },
      )
      .setColor(config.embed.error)
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  }
};

export default {
  data,
  execute,
} satisfies ManagerEvent<'messageCreate'>;
