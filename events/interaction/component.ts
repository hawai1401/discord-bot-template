import type { BotButtonEvent, BotEvent, BotSelectMenuEvent } from '@/types';
import { FALLBACK_LOCALE, t } from '@/providers/i18n.provider';
import { TemplateContainerBuilder } from '@/providers/template.provider';
import { MessageFlags } from 'discord.js';
import { interactionLog } from '@/logger';
import type { Locale } from '@/prisma/generated/enums';

const data: BotEvent<'interactionCreate'>['data'] = {
  event: 'interactionCreate',
  name: 'Component Interaction',
};

const execute: BotEvent<'interactionCreate'>['execute'] = async (
  client,
  interaction,
) => {
  if (!interaction.isButton() && !interaction.isAnySelectMenu()) return;

  const interactionName = interaction.customId.split('_')[0];
  const authorId = interaction.customId.split('_')[1];
  if (!interactionName || !authorId) return;

  const lng: Locale =
    (interaction.guildId
      ? await client.guilds.locales.fetch(interaction.guildId)
      : null) ??
    // @ts-expect-error Can't type the proprety to match Locale keys
    Locale?.[interaction.guild?.preferredLocale ?? interaction.locale] ??
    FALLBACK_LOCALE;

  if (authorId !== interaction.user.id && authorId !== client.user.id)
    return await interaction.reply({
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      components: [
        TemplateContainerBuilder.error(
          t({
            lng,
            key: 'interaction.not_user_command',
          }),
        ),
      ],
    });

  const interactionIsButton = interaction.isButton();
  const componentEvent = interactionIsButton
    ? client.buttons.get(interactionName)
    : client.selectMenus.get(interactionName);

  if (!componentEvent)
    return await interaction.reply({
      components: [
        TemplateContainerBuilder.error(
          t({
            lng,
            key: 'interaction.unknown',
          }),
        ),
      ],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });

  interactionLog({
    type: interactionIsButton ? 'button' : 'selector',
    name: componentEvent.data.name,
    user: interaction.user,
    guild: interaction.guild,
  });

  try {
    if (interactionIsButton)
      await (componentEvent as BotButtonEvent).execute(
        client,
        lng,
        interaction,
        interaction.customId.split('_').slice(2),
      );
    else
      await (componentEvent as BotSelectMenuEvent).execute(
        client,
        lng,
        interaction,
        interaction.customId.split('_').slice(2),
      );
  } catch (e) {
    if (!interaction.deferred)
      await interaction[interaction.replied ? 'followUp' : 'reply']({
        components: [
          TemplateContainerBuilder.error(
            t({
              lng,
              key: 'interaction.an_error_occured',
            }),
          ),
        ],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });

    throw e;
  }
};

export default {
  data,
  execute,
} satisfies BotEvent<'interactionCreate'>;
