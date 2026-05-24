/* eslint-disable */
// @ts-nocheck

import type { BotButtonEvent } from '@/types';

const data: BotButtonEvent['data'] = {
  name: '',
};

type ButtonData = [];

const execute: BotButtonEvent<ButtonData>['execute'] = async (
  client,
  locale,
  interaction,
  [],
) => {};

export default { data, execute } satisfies BotButtonEvent<ButtonData>;
