import { TemplateEmbedBuilder } from '@/providers/template.provider';
import type { ManagerCommandService } from '@/types';
import type { EmbedBuilder } from 'discord.js';

export const getPingData: ManagerCommandService<
  null,
  { embeds: [EmbedBuilder] }
> = async (client) => {
  const startDiscordApiPing = performance.now();
  await fetch('https://discord.com/api/v10');
  const discordApiPing = (performance.now() - startDiscordApiPing) / 2;

  return {
    embeds: [
      TemplateEmbedBuilder.normal()
        .setTimestamp()
        .setFields(
          {
            name: "🔷 - Discord's API",
            value: `**${discordApiPing.toFixed(2)}** ms`,
          },
          {
            name: '🤖 - Bot',
            value: `**${client.ws.ping}** ms`,
          },
        ),
    ],
  };
};
