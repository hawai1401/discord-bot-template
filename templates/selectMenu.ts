/* eslint-disable */
// @ts-nocheck

import type { BotSelectMenuEvent } from '@/types';
import { ComponentType, type AnySelectMenuInteraction } from 'discord.js';

const data: BotSelectMenuEvent['data'] = {
  name: '',
  type: ComponentType.SelectMenu,
};

type SelectMenuData = [];

const execute: BotSelectMenuEvent<
  AnySelectMenuInteraction,
  SelectMenuData
>['execute'] = async (client, locale, interaction, []) => {};

export default { data, execute } satisfies BotSelectMenuEvent<
  AnySelectMenuInteraction,
  SelectMenuData
>;
