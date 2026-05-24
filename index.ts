import 'dotenv/config';
import { eventsHandler } from './handlers/managerHandlers';
import { Partials, ShardingManager } from 'discord.js';
import { ManagerClient } from '@/types';
import { init } from './providers/i18n.provider';

const client = new ManagerClient({
  intents: 53608447,
  partials: [
    Partials.Channel,
    Partials.GuildMember,
    Partials.GuildScheduledEvent,
    Partials.Message,
    Partials.Reaction,
    Partials.SoundboardSound,
    Partials.User,
    Partials.ThreadMember,
  ],
})
  .setMaxListeners(0)
  .setShardingManager(
    new ShardingManager('./bot.ts', {
      token: process.env.CLIENT_TOKEN,
    }),
  );

(async () => {
  await init();

  await eventsHandler(client);

  await client.login(process.env.MANAGER_TOKEN);
})();
