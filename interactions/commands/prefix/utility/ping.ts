import type { BotPrefixCommand, BotPrefixCommandData } from '@/types';
import { getPingData } from '@/services/utility/ping.service';

const data = {
  name: 'ping',
  description:
    "See the latency of the bot, the database and the discord's api.",
  alias: ['latence'],
  options: [],
} as const satisfies BotPrefixCommandData;

const execute: BotPrefixCommand<typeof data>['execute'] = async (
  client,
  locale,
  message,
  _args, // eslint-disable-line @typescript-eslint/no-unused-vars
) => {
  await message.reply(
    await getPingData(client, locale, {
      user: message.author,
      guildId: message.guildId,
    }),
  );
};

export default { data, execute } satisfies BotPrefixCommand<typeof data>;
