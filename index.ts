import 'dotenv/config';
import { eventsHandler } from './handlers/managerHandlers';
import { Partials, ShardingManager } from 'discord.js';
import { ManagerClient } from '@/types';
import { init } from './providers/i18n.provider';
import { log, setShardId } from './logger';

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
  setShardId('MANAGER');

  await init();

  const result = await eventsHandler(client);
  log('manager', `${result.loaded} events loaded.`);

  await client.login(process.env.MANAGER_TOKEN);
})();
