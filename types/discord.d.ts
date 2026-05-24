import type { LocaleManager } from '@/managers';
import type { Snowflake } from 'discord.js';

declare module 'discord.js' {
  interface UserManager {
    parseId: (resolvable: string | null) => Snowflake | null;
  }

  interface GuildManager {
    locales: LocaleManager;
  }
}
