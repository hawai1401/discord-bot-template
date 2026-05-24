/* eslint-disable */
// @ts-nocheck

import type { BotPrefixCommand, BotPrefixCommandData } from '@/types';

const data = {
  name: '',
  description: '',
  alias: [],
  options: [],
} as const satisfies BotPrefixCommandData;

const execute: BotPrefixCommand<typeof data>['execute'] = async (
  client,
  locale,
  message,
  [],
) => {};

export default { data, execute } satisfies BotPrefixCommand<typeof data>;
