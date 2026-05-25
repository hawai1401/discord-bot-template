import { ManagerClient } from '@/types';
import type { ManagerEvent, ManagerSlashCommand } from '@/types';
import { baseHandler } from './baseHandler';
import {
  REST,
  Routes,
  type RESTPostAPIChatInputApplicationCommandsJSONBody,
} from 'discord.js';
import { error, log } from '@/logger';
import config from '@/config.json';

export const eventsHandler = (client: ManagerClient) =>
  baseHandler<ManagerEvent>({
    name: 'event',
    basePath: './events',
    skipFolder: (folder) => folder !== 'manager',
    setFile(file) {
      client[file.data.once ? 'once' : 'on'](file.data.event, (...args) =>
        file.execute(client, ...args),
      );
    },
  });

export const slashCommandsHandler = async (client: ManagerClient) => {
  const jsonCommandBuilders: RESTPostAPIChatInputApplicationCommandsJSONBody[] =
    [];

  const result = await baseHandler<ManagerSlashCommand>({
    name: 'slash command',
    basePath: './interactions/commands/slash',
    skipFolder: (folder) => folder !== 'manager',
    setFile(file, folder) {
      jsonCommandBuilders.push(file.data.toJSON());
      client.commands.slash.set({ data: file.data, category: folder }, file);
    },
  });

  try {
    log('global slash command', 'Deploying...');
    await new REST()
      .setToken(process.env.MANAGER_TOKEN!)
      .put(Routes.applicationCommands(config.manager.id), {
        body: jsonCommandBuilders,
      });
    log('global slash command', 'Success !');
  } catch (e) {
    error('global slash command deploy', e);
  }

  await client.application.commands.fetch();
  for (const [, command] of client.application.commands.cache) {
    const botCommandKey = client.commands.slash.findKey(
      ({ data: { name } }) => name === command.name,
    );
    const botCommand = client.commands.slash.find(
      ({ data: { name } }) => name === command.name,
    );
    if (!botCommandKey || !botCommand) continue;

    client.commands.slash.delete(botCommandKey);
    client.commands.slash.set({ ...botCommandKey, id: command.id }, botCommand);
  }

  return result;
};
