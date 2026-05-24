import { prisma } from '@/database/prisma';
import type { Locale } from '@/prisma/generated/enums';
import type { BotClient, OptionalValue } from '@/types';
import { Collection, type Snowflake } from 'discord.js';

export class LocaleManager {
  public cache: Collection<Snowflake, Locale>;

  static readonly guildLocaleConfigFields = {
    locale: true,
  };

  constructor(private client: BotClient) {
    this.cache = new Collection();
  }

  async fetch(
    guildId?: null | undefined,
    options?: { force?: boolean },
  ): Promise<typeof this.cache>;
  async fetch(
    guildId?: Snowflake,
    options?: { force?: boolean },
  ): Promise<Locale>;
  async fetch(
    guildId?: OptionalValue<Snowflake>,
    options?: { force?: boolean },
  ) {
    if (!guildId) {
      for (const guild of await prisma.guild.findMany({
        where: { id: { in: this.client.guilds.cache.keys().toArray() } },
      }))
        this.cache.set(guild.id, guild.locale);

      return this.cache;
    }

    const cacheLocale = this.cache.get(guildId);
    if (!options?.force && cacheLocale) return cacheLocale;

    const { locale } = await prisma.guild.findUniqueOrThrow({
      where: { id: guildId },
      select: LocaleManager.guildLocaleConfigFields,
    });

    this.cache.set(guildId, locale);

    return locale;
  }

  async set(guildId: Snowflake, locale: Locale) {
    await prisma.guild.update({ where: { id: guildId }, data: { locale } });

    this.cache.set(guildId, locale);
  }

  async delete(guildId: Snowflake) {
    await prisma.guild.delete({ where: { id: guildId } });
  }
}
