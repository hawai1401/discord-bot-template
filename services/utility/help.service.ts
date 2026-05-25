import { ContainerBuilder } from '@/classes/builders';
import { StringSelectMenuBuilder } from '@/classes/builders/buildersV1';
import type { BotCommandService, OptionalValue } from '@/types';
import {
  ApplicationCommandOptionType,
  chatInputApplicationCommandMention,
  MessageFlags,
  type User,
} from 'discord.js';
import config from '@/config.json';
import { BotClient } from '@/types';
import type { Locale } from '@/prisma/generated/enums';
import { t } from '@/providers/i18n.provider';

export const getCategories = (client: BotClient) =>
  client.commands.slash
    .keys()
    .toArray()
    .reduce<string[]>((prev, curr) => {
      if (prev.includes(curr.category)) return prev;
      prev.push(curr.category);
      return prev;
    }, []);

export const getSelector = (
  client: BotClient,
  lng: Locale,
  {
    defaultValue,
    user,
    isPrefixCommand,
  }: {
    defaultValue?: OptionalValue<string>;
    user: User;
    isPrefixCommand?: OptionalValue<boolean>;
  },
) => {
  const homeTranslation = t({
    key: `utility.help.home`,
    lng,
  });

  return new StringSelectMenuBuilder({
    values: [
      {
        value: 'home',
        content: {
          text: `${homeTranslation.charAt(0).toUpperCase()}${homeTranslation.slice(1)}`,
          emoji: config.emojis.home,
        },
        default: !defaultValue,
      },
      ...getCategories(client).map((category) => {
        const categoryTranslation =
          t({
            key: `utility.help.${category}`,
            lng,
            vars: { unsafeMode: true },
          }) ?? category;
        return {
          value: category,
          content: {
            text: `${categoryTranslation.charAt(0).toUpperCase()}${categoryTranslation.slice(1)}`,
            // @ts-expect-error Can't type the proprety to match config.emojis keys
            emoji: config.emojis?.[category] ?? config.emojis.home,
          },
          default: category === defaultValue,
        };
      }),
    ],
  }).setValue(`help_${user.id}_${isPrefixCommand ? 'prefix' : 'slash'}`);
};

export const getHomeContainer: BotCommandService<
  { user: User; isPrefixCommand?: OptionalValue<boolean> },
  { flags: MessageFlags.IsComponentsV2; components: [ContainerBuilder] }
> = async (client, lng, { user, isPrefixCommand }) => {
  const homeTranslation = t({
    key: `utility.help.home`,
    lng,
  });
  return {
    flags: MessageFlags.IsComponentsV2,
    components: [
      new ContainerBuilder('neutral')
        .addTexts(
          `## ${config.emojis.home} - ${homeTranslation.charAt(0).toUpperCase()}${homeTranslation.slice(1)}`,
        )
        .addSeparators({ size: 'Large' })
        .addTexts(t({ key: `utility.help.home_message`, lng, vars: { user } }))
        .addSeparators({ size: 'Large' })
        .addSelectMenus(getSelector(client, lng, { user, isPrefixCommand })),
    ],
  };
};

export const getSlashCommandCategoryContainer: BotCommandService<
  { user: User; category: string },
  { flags: MessageFlags.IsComponentsV2; components: [ContainerBuilder] }
> = async (client, lng, { user, category }) => {
  const categoryName =
    t({ key: `utility.help.${category}`, lng, vars: { unsafeMode: true } }) ??
    category;

  const container = new ContainerBuilder('neutral')
    .addTexts(
      // @ts-expect-error Can't type the proprety to match config.emojis keys
      `## ${config.emojis?.[category] ?? config.emojis.home} - ${categoryName.charAt(0).toUpperCase()}${categoryName.slice(1)}`,
    )
    .addSeparators({ size: 'Large' });

  const commands = client.commands.slash.filter(
    (_, key) => key.category === category,
  );
  const applicationCommands = client.application.commands.cache.filter(
    (applicationCommand) =>
      !!commands.find(
        (command) => command.data.name === applicationCommand.name,
      ),
  );

  for (const [
    applicationCommandId,
    applicationCommand,
  ] of applicationCommands) {
    if (
      applicationCommand.options.find(
        (option) => option.type === ApplicationCommandOptionType.Subcommand,
      )
    ) {
      for (const applicationSubCommand of applicationCommand.options.filter(
        (option) => option.type === ApplicationCommandOptionType.Subcommand,
      ))
        container.addTexts(
          `${chatInputApplicationCommandMention(applicationCommand.name, applicationSubCommand.name, applicationCommandId)}\n> ${lng === 'en' ? applicationSubCommand.description : (applicationSubCommand.descriptionLocalizations?.[lng] ?? applicationSubCommand.description)}\n\n${t({ key: `utility.help.available_in_prefix`, lng })} : ${client.commands.prefix.find((prefixCommand) => prefixCommand.data.name === `${applicationCommand.name}${applicationSubCommand.name}`) ? config.emojis.success : config.emojis.error}`,
        );
    } else
      container.addTexts(
        `${chatInputApplicationCommandMention(applicationCommand.name, applicationCommandId)}\n> ${lng === 'en' ? applicationCommand.description : (applicationCommand.descriptionLocalizations?.[lng] ?? applicationCommand.description)}\n\n${t({ key: `utility.help.available_in_prefix`, lng })} : ${client.commands.prefix.find((prefixCommand) => prefixCommand.data.name.startsWith(applicationCommand.name)) ? config.emojis.success : config.emojis.error}`,
      );

    container.addSeparators({ size: 'Small' });
  }

  container
    .popComponents()
    .addSeparators({ size: 'Large' })
    .addSelectMenus(getSelector(client, lng, { user, defaultValue: category }));

  return {
    flags: MessageFlags.IsComponentsV2,
    components: [container],
  };
};

export const getPrefixCommandCategoryContainer: BotCommandService<
  { user: User; category: string },
  { flags: MessageFlags.IsComponentsV2; components: [ContainerBuilder] }
> = async (client, lng, { user, category }) => {
  const categoryName =
    t({ key: `utility.help.${category}`, lng, vars: { unsafeMode: true } }) ??
    category;
  const container = new ContainerBuilder('neutral')
    .addTexts(
      // @ts-expect-error Can't type the proprety to match config.emojis keys
      `## ${config.emojis?.[category] ?? config.emojis.home} - ${categoryName.charAt(0).toUpperCase()}${categoryName.slice(1)}`,
    )
    .addSeparators({ size: 'Large' });

  const commands = client.commands.slash.filter(
    (_, key) => key.category === category,
  );
  const prefixCommands = client.commands.prefix.filter(
    (prefixCommand) =>
      !!commands.find((command) =>
        command.data.name.startsWith(prefixCommand.data.name),
      ),
  );

  for (const [, prefixCommand] of prefixCommands)
    container
      .addTexts(
        `\`${config.client.prefix}${prefixCommand.data.name}\`\n> ${prefixCommand.data.description}\nAlias : ${prefixCommand.data.alias.length > 0 ? prefixCommand.data.alias.map((alias) => `\`${alias}\``).join(', ') : 'None'}`,
      )
      .addSeparators({ size: 'Small' });

  container
    .popComponents()
    .addSeparators({ size: 'Large' })
    .addSelectMenus(
      getSelector(client, lng, {
        user,
        defaultValue: category,
        isPrefixCommand: true,
      }),
    );

  return {
    flags: MessageFlags.IsComponentsV2,
    components: [container],
  };
};
