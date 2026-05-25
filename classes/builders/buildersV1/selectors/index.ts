import type { ChannelSelectMenuBuilder } from './channelSelectMenuBuilder';
import type { MentionableSelectMenuBuilder } from './mentionableSelectMenuBuilder';
import type { RoleSelectMenuBuilder } from './roleSelectMenuBuilder';
import type { StringSelectMenuBuilder } from './stringSelectMenuBuilder';
import type { UserSelectMenuBuilder } from './userSelectMenuBuilder';

export * from './channelSelectMenuBuilder';
export * from './mentionableSelectMenuBuilder';
export * from './roleSelectMenuBuilder';
export * from './stringSelectMenuBuilder';
export * from './userSelectMenuBuilder';

export type AnySelectorBuilder =
  | ChannelSelectMenuBuilder
  | RoleSelectMenuBuilder
  | UserSelectMenuBuilder
  | StringSelectMenuBuilder
  | MentionableSelectMenuBuilder;
