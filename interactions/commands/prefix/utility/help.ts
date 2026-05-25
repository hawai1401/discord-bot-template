import type { BotPrefixCommand, BotPrefixCommandData } from '@/types';
import { getHomeContainer } from '@/services/utility/help.service';
import { MessageFlags } from 'discord.js';
import { ContainerBuilder } from '@/classes/builders';
import config from '@/config.json';
import { TemplateContainerBuilder } from '@/providers/template.provider';

const data = {
  name: 'help',
  description:
    "List all the bot's commands or give help on a specific command.",
  alias: [],
  options: [
    {
      type: 'string',
      name: 'command',
      description: 'The command you want to have a detailed help.',
      required: false,
    },
  ],
} as const satisfies BotPrefixCommandData;

const execute: BotPrefixCommand<typeof data>['execute'] = async (
  client,
  locale,
  message,
  [commandName],
) => {
  if (!commandName)
    return await message.reply(
      await getHomeContainer(client, locale, {
        user: message.author,
        isPrefixCommand: true,
      }),
    );

  const command = client.commands.prefix.find(
    (prefixCommand) => prefixCommand.data.name === commandName,
  );

  if (!command)
    return await message.reply({
      flags: MessageFlags.IsComponentsV2,
      components: [
        TemplateContainerBuilder.error('No command found with this name !'),
      ],
    });

  const container = new ContainerBuilder('neutral')
    .addTexts(`## \`${config.client.prefix}${command.data.name}\``)
    .addSeparators({ size: 'Large' })
    .addTexts('### Description', `> ${command.data.description}`);

  if (command.data.alias.length > 0)
    container
      .addSeparators({ size: 'Large' })
      .addTexts(
        '### Alias',
        `${command.data.alias.map((alias) => `- \`${alias}\``).join('\n')}`,
      );

  if (command.data.options.length > 0)
    container
      .addSeparators({ size: 'Large' })
      .addTexts(
        '### Options',
        ...command.data.options.map(
          (option) =>
            `>>> **Name** : ${option.name}\n**Description** : ${option.description}\n**Type** : ${option.type}${option.type === 'number' ? `${option.min ? `\n**Minimum : ${option.min}**` : ''}${option.max ? `\n**Maximum : ${option.max}**` : ''}` : ''}\n**Required** : ${option.required ? config.emojis.success : config.emojis.error}`,
        ),
      );

  return await message.reply({
    flags: MessageFlags.IsComponentsV2,
    components: [container],
  });
};

export default { data, execute } satisfies BotPrefixCommand<typeof data>;
