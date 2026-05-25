import type { BotClient, ManagerClient } from '../classes/client';
import type { Locale } from '@/prisma/generated/enums';
import type {
  AnySelectMenuInteraction,
  AutocompleteInteraction,
  ButtonInteraction,
  Channel,
  ChatInputCommandInteraction,
  ClientEvents,
  Guild,
  Message,
  PermissionFlagsBits,
  Role,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandsOnlyBuilder,
  User,
} from 'discord.js';
import type { OptionalValue } from './utils';

export type Option =
  | 'user'
  | 'channel'
  | 'role'
  | 'string'
  | 'number'
  | 'guild';

interface BaseBotPrefixCommandOption<T extends Option> {
  name: string;
  description: string;
  type: T;
  required: boolean;
}
interface NumberBotPrefixCommandOption extends BaseBotPrefixCommandOption<'number'> {
  min?: number;
  max?: number;
}

export type BotPrefixCommandOption =
  | BaseBotPrefixCommandOption<'user'>
  | BaseBotPrefixCommandOption<'channel'>
  | BaseBotPrefixCommandOption<'role'>
  | BaseBotPrefixCommandOption<'string'>
  | NumberBotPrefixCommandOption
  | BaseBotPrefixCommandOption<'guild'>;

export interface BotPrefixCommandData {
  name: string;
  alias: string[];
  description: string;
  permission?: keyof typeof PermissionFlagsBits;
  options: BotPrefixCommandOption[];
}

export interface BaseEvent<
  C extends BotClient | ManagerClient,
  T extends keyof ClientEvents = keyof ClientEvents,
> {
  data: { event: T; name: string; once?: OptionalValue<boolean> };
  execute: (client: C, ...args: ClientEvents[T]) => Promise<unknown>;
}
export type BotEvent<T extends keyof ClientEvents = keyof ClientEvents> =
  BaseEvent<BotClient, T>;

export type ManagerEvent<T extends keyof ClientEvents = keyof ClientEvents> =
  BaseEvent<ManagerClient, T>;

export interface BotButtonEvent<D extends Array<unknown> = string[]> {
  data: {
    name: string;
  };
  execute: (
    client: BotClient,
    locale: Locale,
    interaction: ButtonInteraction,
    data: D,
  ) => Promise<unknown>;
}

export interface BotSelectMenuEvent<
  T extends AnySelectMenuInteraction = AnySelectMenuInteraction,
  D extends Array<unknown> = string[],
> {
  data: {
    name: string;
    type: T['componentType'];
  };
  execute: (
    client: BotClient,
    locale: Locale,
    interaction: T,
    data: D,
  ) => Promise<unknown>;
}

export interface BotAutocompleteEvent {
  data: {
    name: string;
  };
  execute: (
    client: BotClient,
    locale: Locale,
    interaction: AutocompleteInteraction,
  ) => Promise<unknown>;
}

export interface BotSlashCommand {
  data: SlashCommandOptionsOnlyBuilder | SlashCommandSubcommandsOnlyBuilder;
  execute: (
    client: BotClient,
    locale: Locale,
    interaction: ChatInputCommandInteraction,
  ) => Promise<unknown>;
  ephemeral?: OptionalValue<boolean>;
}
export interface ManagerSlashCommand {
  data: SlashCommandOptionsOnlyBuilder | SlashCommandSubcommandsOnlyBuilder;
  execute: (
    client: ManagerClient,
    interaction: ChatInputCommandInteraction,
  ) => Promise<unknown>;
  ephemeral?: OptionalValue<boolean>;
}

export interface SlashCommandKey {
  data: BotSlashCommand['data'];
  category: string;
  id?: OptionalValue<string>;
}

export type BotPrefixCommandArg =
  | string
  | number
  | User
  | Channel
  | Role
  | Guild;

export type BotPrefixCommandOptionToType = {
  string: string;
  number: number;
  user: User;
  channel: Channel;
  role: Role;
  guild: Guild;
};

export type BotPrefixCommandOptionToTypes<
  T extends readonly BotPrefixCommandOption[],
> = {
  [K in keyof T]: T[K] extends BotPrefixCommandOption
    ? T[K]['required'] extends true
      ? BotPrefixCommandOptionToType[T[K]['type']]
      : OptionalValue<BotPrefixCommandOptionToType[T[K]['type']]>
    : never;
};

export interface BotPrefixCommand<
  T extends BotPrefixCommandData = BotPrefixCommandData,
> {
  data: T;
  execute: (
    client: BotClient,
    locale: Locale,
    message: Message<true>,
    args: BotPrefixCommandOptionToTypes<T['options']>,
  ) => Promise<unknown>;
}

export type BotCommandService<O, R> = (
  client: BotClient,
  locale: Locale,
  options: O,
) => Promise<R>;
export type ManagerCommandService<O, R> = (
  client: ManagerClient,
  options: O,
) => Promise<R>;
