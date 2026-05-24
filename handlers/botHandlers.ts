import { BotClient } from '@/types';
import type {
  BotAutocompleteEvent,
  BotButtonEvent,
  BotEvent,
  BotPrefixCommand,
  BotSelectMenuEvent,
  BotSlashCommand,
} from '@/types';
import { baseHandler } from './baseHandler';
import {
  REST,
  Routes,
  type RESTPostAPIChatInputApplicationCommandsJSONBody,
} from 'discord.js';
import { error, log } from '@/logger';
import config from '@/config.json';
import { SkipFolderError } from '@/class/safeErrors';

const folderWhitelist = ['manager'];

export const eventsHandler = async (client: BotClient) => {
  await baseHandler<BotEvent>({
    name: 'event',
    basePath: './events',
    setFile(file, folder) {
      if (folderWhitelist.includes(folder)) throw new SkipFolderError();
      client[file.data.once ? 'once' : 'on'](file.data.event, (...args) =>
        file.execute(client, ...args),
      );
    },
  });
};

export const autocompletesHandler = async (client: BotClient) => {
  await baseHandler<BotAutocompleteEvent>({
    name: 'autocomplete',
    basePath: './interactions/autocompletes',
    setFile(file) {
      client.autocompletes.set(file.data.name, file);
    },
  });
};

export const buttonsHandler = async (client: BotClient) => {
  await baseHandler<BotButtonEvent>({
    name: 'button',
    basePath: './interactions/buttons',
    setFile(file) {
      client.buttons.set(file.data.name, file);
    },
  });
};

export const selectMenusHandler = async (client: BotClient) => {
  await baseHandler<BotSelectMenuEvent>({
    name: 'select menu',
    basePath: './interactions/selectMenus',
    setFile(file) {
      client.selectMenus.set(file.data.name, file);
    },
  });
};

export const prefixCommandsHandler = async (client: BotClient) => {
  await baseHandler<BotPrefixCommand>({
    name: 'prefix command',
    basePath: './interactions/commands/prefix',
    setFile(file) {
      client.commands.prefix.set(file.data.name, file);
    },
  });
};

export const slashCommandsHandler = async (client: BotClient) => {
  const jsonCommandBuilders: RESTPostAPIChatInputApplicationCommandsJSONBody[] =
    [];

  await baseHandler<BotSlashCommand>({
    name: 'prefix command',
    basePath: './interactions/commands/prefix',
    setFile(file, folder) {
      if (folderWhitelist.includes(folder)) throw new SkipFolderError();
      client.commands.slash.set({ data: file.data, category: folder }, file);
    },
  });

  try {
    log('global slash command', 'Déploiement en cours...');
    await new REST()
      .setToken(process.env.CLIENT_TOKEN)
      .put(Routes.applicationCommands(config.client.id), {
        body: jsonCommandBuilders,
      });
    log('global slash command', 'Succès !');
  } catch (e) {
    error('global slash command deploy', e);
  }

  log('slash command', 'Ajout des id...');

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

  log('slash command', 'Succès !');
};
