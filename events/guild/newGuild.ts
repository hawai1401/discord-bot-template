import { prisma } from '@/database/prisma';
import { Locale } from '@/prisma/generated/enums';
import { FALLBACK_LOCALE } from '@/providers/i18n.provider';
import type { BotEvent } from '@/types';

const data: BotEvent<'guildCreate'>['data'] = {
  name: 'New guild',
  event: 'guildCreate',
};

const execute: BotEvent<'guildCreate'>['execute'] = async (_client, guild) => {
  await prisma.guild.create({
    data: {
      id: guild.id,
      locale: (Object.values(Locale) as string[]).includes(
        guild.preferredLocale,
      )
        ? (guild.preferredLocale as Locale)
        : FALLBACK_LOCALE,
    },
  });
};

export default { data, execute } satisfies BotEvent<'guildCreate'>;
