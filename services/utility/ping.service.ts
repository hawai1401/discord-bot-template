import { prisma } from '@/database/prisma';
import { parseEmbed } from '@/providers/i18n.provider';
import { TemplateEmbedBuilder } from '@/providers/template.provider';
import type { BotCommandService, OptionalValue } from '@/types';
import type { EmbedBuilder, Snowflake, User } from 'discord.js';

export const getPingData: BotCommandService<
  {
    user: User;
    guildId?: OptionalValue<Snowflake>;
  },
  { embeds: [EmbedBuilder] }
> = async (client, lng, { user, guildId }) => {
  const startDatabasePing = performance.now();
  if (guildId) await prisma.guild.findUnique({ where: { id: guildId } });
  else await prisma.$queryRaw`SELECT 1`;
  const databasePing = performance.now() - startDatabasePing;

  const startDiscordApiPing = performance.now();
  await fetch('https://discord.com/api/v10');
  const discordApiPing = (performance.now() - startDiscordApiPing) / 2;

  return {
    embeds: [
      parseEmbed(
        {
          key: 'utility.ping.embeds.ping',
          lng,
          vars: {
            discordApiPing: discordApiPing.toFixed(2),
            botPing: client.ws.ping,
            databasePing: databasePing.toFixed(2),
            user,
            displayAvatarURL: user.displayAvatarURL(),
          },
        },
        TemplateEmbedBuilder.normal().setTimestamp(),
      ),
    ],
  };
};
