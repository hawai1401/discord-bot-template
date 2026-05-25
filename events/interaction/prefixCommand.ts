import config from '@/config.json';
import { interactionLog } from '@/logger';
import { type BotEvent, type BotPrefixCommandArg } from '@/types';
import { parsePrefixCommandArguments } from '@/utils/parsePrefixCommandArgs';
import {
  TemplateContainerBuilder,
  TemplateEmbedBuilder,
} from '@/providers/template.provider';
import { DISCORD_PERMISSIONS } from '@/utils/variables';
import type { Locale } from '@/prisma/generated/enums';
import { FALLBACK_LOCALE } from '@/providers/i18n.provider';
import {
  InvalidArgumentsError,
  MissingArgumentsError,
} from '@/classes/safeErrors';
import { MessageFlags } from 'discord.js';

const data: BotEvent<'messageCreate'>['data'] = {
  event: 'messageCreate',
  name: 'Prefix Commands',
};

const execute: BotEvent<'messageCreate'>['execute'] = async (
  client,
  message,
) => {
  const commandName = message.content.split(' ')[0];
  if (
    !message.inGuild() ||
    !commandName ||
    !commandName.startsWith(config.client.prefix) ||
    commandName.slice(config.client.prefix.length) === 'eval'
  )
    return;

  const command = client.commands.prefix.find(
    (prefixCommand) =>
      prefixCommand.data.name ===
        commandName!.slice(config.client.prefix.length) ||
      prefixCommand.data.alias.includes(
        commandName.slice(config.client.prefix.length),
      ),
  );
  if (!command) {
    const similarCommands = client.commands.prefix.filter(
      (prefixCommand) =>
        prefixCommand.data.name.startsWith(
          commandName.slice(config.client.prefix.length),
        ) ||
        prefixCommand.data.alias.find((a) =>
          a.startsWith(commandName.slice(config.client.prefix.length)),
        ),
    );
    if (similarCommands.size === 0)
      return await message.reply({
        flags: MessageFlags.IsComponentsV2,
        components: [
          TemplateContainerBuilder.error(
            'No commands found with this name or similar to this name !',
          ),
        ],
      });

    return await message.reply({
      flags: MessageFlags.IsComponentsV2,
      components: [
        TemplateContainerBuilder.error(
          `### ${
            config.emojis.error
          } - No commands found with this name !\n\nHere are some similar commands :\n>>> ${similarCommands
            .map((prefixCommand) => `- ${prefixCommand.data.name}`)
            .join('\n')}`,
        ),
      ],
    });
  }

  if (
    command.data.permission &&
    !(await message.guild.members.fetch(message.author.id)).permissions.has(
      command.data.permission,
    )
  )
    return await message.reply({
      flags: MessageFlags.IsComponentsV2,
      components: [
        TemplateContainerBuilder.error(
          `You aren't allowed to use this command !\n\n> **Missing permission** : ${
            DISCORD_PERMISSIONS[command.data.permission]
          }`,
        ),
      ],
    });

  interactionLog({
    type: 'prefix',
    name: commandName.slice(config.client.prefix.length),
    user: message.author,
    guild: message.guild,
  });

  const locale: Locale =
    (await client.guilds.locales.fetch(message.guildId)) ??
    // @ts-expect-error Can't type the proprety to match Locale keys
    Locale?.[message.guild?.preferredLocale ?? interaction.locale] ??
    FALLBACK_LOCALE;

  let parsedArgs: BotPrefixCommandArg[];

  try {
    parsedArgs = await parsePrefixCommandArguments({
      client,
      guild: message.guild,
      message,
      argumentsData: command.data.options,
    });
  } catch (e) {
    if (e instanceof MissingArgumentsError) {
      return await message.reply({
        embeds: [
          TemplateEmbedBuilder.error()
            .setDescription('### Some arguments are missing !')
            .addFields(
              e.missingArguments.map((missingArgument) => ({
                name: missingArgument.name,
                value: `>>> **Position** : ${missingArgument.position}\n**Description** : ${missingArgument.description}\n**Type** : ${missingArgument.type}${missingArgument.type === 'number' ? `${missingArgument.min ? `\n**Minimum : ${missingArgument.min}**` : ''}${missingArgument.max ? `\n**Maximum : ${missingArgument.max}**` : ''}` : ''}`,
              })),
            ),
        ],
      });
    } else if (e instanceof InvalidArgumentsError) {
      return await message.reply({
        embeds: [
          TemplateEmbedBuilder.error()
            .setDescription('### Some arguments are invalid !')
            .addFields(
              e.invalidArguments.map((invalidArgument) => ({
                name: invalidArgument.name,
                value: `>>> **Position** : ${invalidArgument.position}\n**Description** : ${invalidArgument.description}\n**Type** : ${invalidArgument.type}${invalidArgument.type === 'number' ? `${invalidArgument.min ? `\n**Minimum : ${invalidArgument.min}**` : ''}${invalidArgument.max ? `\n**Maximum : ${invalidArgument.max}**` : ''}` : ''}`,
              })),
            ),
        ],
      });
    } else throw e;
  }

  await command.execute(client, locale, message, parsedArgs);
};

export default {
  data,
  execute,
} satisfies BotEvent<'messageCreate'>;
