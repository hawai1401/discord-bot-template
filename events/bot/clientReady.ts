import { ActivityType, TextChannel } from 'discord.js';
import config from '@/config.json';
import { error, log } from '@/logger';
import type { BotEvent } from '@/types';
import {
  autocompletesHandler,
  buttonsHandler,
  prefixCommandsHandler,
  selectMenusHandler,
  slashCommandsHandler,
} from '@/handlers/botHandlers';
import { setupAntiCrashChannel } from '@/utils/setupAntiCrash';

const data: BotEvent<'clientReady'>['data'] = {
  event: 'clientReady',
  name: 'Start',
  once: true,
};

const execute: BotEvent<'clientReady'>['execute'] = async (client) => {
  log('bot', `${client.user!.tag} est en ligne !`);

  client.user.setPresence({
    activities: [
      {
        name: client.user.displayName,
        type: ActivityType.Streaming,
        url: 'https://twitch.tv/hawai1401',
      },
    ],
  });

  const crashChannel = (await client.channels.fetch(
    config.anti_crash_channel_id,
  )) as TextChannel;

  setupAntiCrashChannel(client, crashChannel);

  await slashCommandsHandler(client).catch((e) => error('slash command', e));
  await prefixCommandsHandler(client).catch((e) => error('prefix command', e));
  await buttonsHandler(client).catch((e) => error('button', e));
  await selectMenusHandler(client).catch((e) => error('select menu', e));
  await autocompletesHandler(client).catch((e) => error('autocomplete', e));

  const managers: {
    name: string;
    fillCache: () => Promise<unknown>;
  }[] = [{ name: 'locale', fillCache: () => client.guilds.locales.fetch() }];

  for (const manager of managers) {
    log(manager.name, 'Filling cache...');
    await manager
      .fillCache()
      .then(() => log(manager.name, 'Success !'))
      .catch((e) => error(manager.name, e));
  }
};

export default {
  data,
  execute,
} satisfies BotEvent<'clientReady'>;
