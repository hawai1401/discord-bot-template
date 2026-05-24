import { LocaleManager } from '@/managers';
import type {
  BotSlashCommand,
  BotPrefixCommand,
  BotButtonEvent,
  SlashCommandKey,
  BotSelectMenuEvent,
  BotAutocompleteEvent,
  ManagerSlashCommand,
  ManagerPrefixCommand,
} from '../types/bot';
import {
  Collection,
  Client,
  type ClientOptions,
  ShardingManager,
} from 'discord.js';

export class BotClient extends Client<true> {
  public commands: {
    slash: Collection<SlashCommandKey, BotSlashCommand>;
    prefix: Collection<string, BotPrefixCommand>;
  };
  public buttons: Collection<string, BotButtonEvent>;
  public selectMenus: Collection<string, BotSelectMenuEvent>;
  public autocompletes: Collection<string, BotAutocompleteEvent>;

  constructor(options: ClientOptions) {
    super(options);

    this.commands = { slash: new Collection(), prefix: new Collection() };
    this.buttons = new Collection();
    this.selectMenus = new Collection();
    this.autocompletes = new Collection();

    this.users.parseId = (input) => {
      if (!input) return null;
      const id = input.replace(/\D/g, '');
      return id.length >= 17 && id.length <= 20 ? id : null;
    };

    this.guilds.locales = new LocaleManager(this);
  }
}

export class ManagerClient extends Client<true> {
  public commands: {
    slash: Collection<SlashCommandKey, ManagerSlashCommand>;
    prefix: Collection<string, ManagerPrefixCommand>;
  };
  public shardingManager: ShardingManager | null;

  constructor(options: ClientOptions) {
    super(options);

    this.commands = {
      slash: new Collection(),
      prefix: new Collection(),
    };

    this.shardingManager = null;
  }

  setShardingManager(shardingManager: ShardingManager) {
    this.shardingManager = shardingManager;
    return this;
  }
}
