import {
  InvalidArgumentsError,
  MissingArgumentsError,
} from '@/classes/safeErrors';
import type {
  BotPrefixCommandArg,
  BotPrefixCommandOption,
  OptionalValue,
} from '@/types';
import type {
  Client,
  Guild,
  Message,
  OmitPartialGroupDMChannel,
} from 'discord.js';

export async function parsePrefixCommandArguments({
  client,
  argumentsData,
  message,
  guild,
}: {
  client: Client;
  argumentsData: BotPrefixCommandOption[];
  message: OmitPartialGroupDMChannel<Message<boolean>>;
  guild?: OptionalValue<Guild>;
}) {
  const args = message.content.split(' ').slice(1);
  const missingArguments: ConstructorParameters<
    typeof MissingArgumentsError
  >[0] = [];

  for (let i = 0; i < argumentsData.length; i++) {
    const argData = argumentsData[i]!;
    const arg = args[i];

    if (argData.required && !arg)
      missingArguments.push({ ...argData, position: i + 1 });
  }

  if (missingArguments.length > 0)
    throw new MissingArgumentsError(missingArguments);

  const invalidArguments: ConstructorParameters<
    typeof InvalidArgumentsError
  >[0] = [];

  const mappedPromiseArgs = args.map(async (arg, i) => {
    const argData =
      argumentsData[i] ?? argumentsData[argumentsData.length - 1]!;

    switch (argData.type) {
      case 'number': {
        const number = Number(arg);
        if (
          (argData.min && number < argData.min) ||
          (argData.max && number > argData.max) ||
          isNaN(number)
        )
          break;

        return number;
      }

      case 'guild':
      case 'channel':
      case 'user': {
        if (argData.type !== 'guild') {
          const mention = message.mentions[`${argData.type}s`].first();
          if (mention) return mention;
        }

        const fetchedArg = await client[`${argData.type}s`]
          .fetch(arg)
          .catch(() => null);
        if (!fetchedArg) break;
        else return fetchedArg;
      }

      case 'role': {
        const mention = message.mentions.roles.first();
        if (mention) return mention;

        const role = await guild?.roles.fetch(arg);
        if (!role) break;
        else return role;
      }

      default:
        return arg;
    }

    invalidArguments.push({ ...argData, position: i + 1 });
  });

  let mappedArgs: (BotPrefixCommandArg | undefined)[] = [];

  for await (const arg of mappedPromiseArgs) mappedArgs.push(arg);

  if (invalidArguments.length > 0)
    throw new InvalidArgumentsError(invalidArguments);
  if (mappedArgs.includes(undefined))
    throw new InvalidArgumentsError(
      args.map((_, i) => ({
        ...(i <= argumentsData.length
          ? argumentsData[i]!
          : argumentsData[argumentsData.length - 1]!),
        position: i + 1,
      })),
    );

  if (
    argumentsData.length > 0 &&
    argumentsData[argumentsData.length - 1]!.type === 'string' &&
    mappedArgs.length > argumentsData.length
  ) {
    let strCount = 0;
    const lastStrArg = mappedArgs.reduce<string[]>((prev, curr) => {
      if (typeof curr !== 'string') return prev;
      prev.push(curr);
      strCount++;
      return prev;
    }, []);

    mappedArgs = mappedArgs.slice(0, mappedArgs.length - strCount);
    mappedArgs.push(lastStrArg.join(' '));
  }

  return mappedArgs as BotPrefixCommandArg[];
}
