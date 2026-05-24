/* eslint-disable */
// @ts-nocheck

import type { BotEvent } from '@/types';

const data: BotEvent<''>['data'] = {
  name: '',
  event: '',
};

const execute: BotEvent<''>['execute'] = async (client) => {};

export default { data, execute } satisfies BotEvent<''>;
