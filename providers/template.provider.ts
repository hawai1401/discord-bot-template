import {
  ContainerBuilder,
  type ContainerBuilderColor,
} from '@/classes/builders';
import { EmbedBuilder } from 'discord.js';
import config from '@/config.json';

export type Template = 'success' | 'warn' | 'error' | 'loading';

export class TemplateContainerBuilder extends ContainerBuilder {
  private static readonly STYLES: Record<
    Template,
    { color: ContainerBuilderColor; emoji: string }
  > = {
    success: { color: 'success', emoji: config.emojis.success },
    warn: { color: 'warn', emoji: config.emojis.warn },
    error: { color: 'error', emoji: config.emojis.error },
    loading: { color: 'neutral', emoji: config.emojis.loading },
  };

  private static createStyled(
    type: keyof typeof TemplateContainerBuilder.STYLES,
    description: string,
  ): ContainerBuilder {
    const { color, emoji } = this.STYLES[type];
    return new ContainerBuilder(color).addTexts(
      `### ${emoji} - ${description}`,
    );
  }

  static error(description: string): ContainerBuilder {
    return this.createStyled('error', description);
  }

  static success(description: string): ContainerBuilder {
    return this.createStyled('success', description);
  }

  static warn(description: string): ContainerBuilder {
    return this.createStyled('warn', description);
  }

  static loading(description: string): ContainerBuilder {
    return this.createStyled('loading', description);
  }
}

export class TemplateEmbedBuilder extends EmbedBuilder {
  static error(): EmbedBuilder {
    return new EmbedBuilder().setColor(config.embed.error);
  }

  static success(): EmbedBuilder {
    return new EmbedBuilder().setColor(config.embed.success);
  }

  static warn(): EmbedBuilder {
    return new EmbedBuilder().setColor(config.embed.warn);
  }

  static normal(): EmbedBuilder {
    return new EmbedBuilder().setColor(config.embed.normal);
  }
}
