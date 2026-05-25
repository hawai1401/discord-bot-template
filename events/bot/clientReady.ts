import { ActivityType } from 'discord.js';
import { error, log, setShardId } from '@/logger';
import type { BotEvent } from '@/types';
import {
  autocompletesHandler,
  buttonsHandler,
  prefixCommandsHandler,
  selectMenusHandler,
  slashCommandsHandler,
} from '@/handlers/botHandlers';
import { setupAntiCrash } from '@/utils/setupAntiCrash';

const data: BotEvent<'clientReady'>['data'] = {
  event: 'clientReady',
  name: 'Start',
  once: true,
};

const execute: BotEvent<'clientReady'>['execute'] = async (client) => {
  setShardId(client.shard?.ids[0] ?? '?');

  client.user.setPresence({
    activities: [
      {
        name: client.user.displayName,
        type: ActivityType.Streaming,
        url: 'https://twitch.tv/hawai1401',
      },
    ],
  });

  setupAntiCrash(client, client.shard?.ids[0]);

  log('bot', 'Loading interactions...');

  const results = await Promise.all([
    slashCommandsHandler(client).catch((e) => {
      error('slash command', e);
      return { name: 'slash command', loaded: 0, failed: 1 };
    }),
    prefixCommandsHandler(client).catch((e) => {
      error('prefix command', e);
      return { name: 'prefix command', loaded: 0, failed: 1 };
    }),
    buttonsHandler(client).catch((e) => {
      error('button', e);
      return { name: 'button', loaded: 0, failed: 1 };
    }),
    selectMenusHandler(client).catch((e) => {
      error('select menu', e);
      return { name: 'select menu', loaded: 0, failed: 1 };
    }),
    autocompletesHandler(client).catch((e) => {
      error('autocomplete', e);
      return { name: 'autocomplete', loaded: 0, failed: 1 };
    }),
  ]);

  const summary = results
    .map(
      (result) =>
        `${result.loaded} ${result.name}${result.loaded > 1 ? 's' : ''}`,
    )
    .join(', ');
  const totalFailed = results.reduce((acc, r) => acc + r.failed, 0);

  log(
    'bot',
    `Interactions loaded: ${summary}.${totalFailed > 0 ? ` (${totalFailed} failures)` : ''}`,
  );

  const managers: {
    name: string;
    fillCache: () => Promise<unknown>;
  }[] = [{ name: 'locale', fillCache: () => client.guilds.locales.fetch() }];

  log('bot', 'Hydrating managers...');
  await Promise.all(
    managers.map((manager) =>
      manager
        .fillCache()
        .then(() => log(manager.name, 'Cache filled successfully.'))
        .catch((e) => error(manager.name, e)),
    ),
  );
};

export default {
  data,
  execute,
} satisfies BotEvent<'clientReady'>;
