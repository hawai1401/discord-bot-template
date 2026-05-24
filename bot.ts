import { Partials } from 'discord.js';
import { BotClient } from '@/types';
import { eventsHandler } from './handlers/botHandlers.ts';

const client = new BotClient({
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
}).setMaxListeners(0);

(async () => {
  await eventsHandler(client);

  await client.login(process.env.CLIENT_TOKEN);
})();
