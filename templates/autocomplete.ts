/* eslint-disable */
// @ts-nocheck

import type { BotAutocompleteEvent } from '@/types';

const data: BotAutocompleteEvent['data'] = {
  name: '',
};

const execute: BotAutocompleteEvent['execute'] = async (
  client,
  locale,
  interaction,
) => {};

export default { data, execute } satisfies BotAutocompleteEvent;
