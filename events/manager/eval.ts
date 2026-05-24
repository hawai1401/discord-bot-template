import { EmbedBuilder } from 'discord.js';
import config from '@/config.json';
import type { BotEvent } from '@/types';

const data: BotEvent<'messageCreate'>['data'] = {
  event: 'messageCreate',
  name: 'Eval',
};

const execute: BotEvent<'messageCreate'>['execute'] = async (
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
      throw new Error("Tentative de divulgation d'informations sensibles !");
    const result = await eval(
      `(async () => {
        const { prisma } = (await import("../../database/prisma.ts"))
      ${code}
      })()`,
    );
    const embed = new EmbedBuilder()
      .setTitle(
        `Commande eval effectué par ${message.author.username} (${message.author.id})`,
      )
      .setFields(
        {
          name: ':computer: - Code',
          value: `\`\`\`js\n${message.content.slice(
            String(`${config.manager.prefix}eval`).length + 1,
          )}\`\`\``,
        },
        {
          name: '<:coche:1408551329026146334> - Succès',
          value: `\`\`\`${result ? result.toString() : 'null'}\`\`\``,
        },
      )
      .setColor(config.embed.success)
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (e) {
    const embed = new EmbedBuilder()
      .setTitle(
        `Commande eval effectué par ${message.author.username} (${message.author.id})`,
      )
      .setFields(
        {
          name: ':computer: - Code',
          value: `\`\`\`js\n${message.content.slice(
            String(`${config.manager.prefix}eval`).length + 1,
          )}\`\`\``,
        },
        {
          name: '<:croix:1408551342821212230> - Erreur',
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
} satisfies BotEvent<'messageCreate'>;
