import {
  ButtonBuilder as DiscordButtonBuilder,
  ButtonStyle,
  type ComponentEmojiResolvable,
} from 'discord.js';
import { BaseDiscordBuilder } from '../baseDiscordBuilder';
import type { Optional, OptionalValue, Partial } from '@/types';

export type ButtonColor = 'blue' | 'gray' | 'red' | 'green';
export type ButtonType = 'button' | 'link';

export const ButtonColorToButtonStyle = {
  blue: ButtonStyle.Primary,
  gray: ButtonStyle.Secondary,
  red: ButtonStyle.Danger,
  green: ButtonStyle.Success,
} as const;

export const ButtonStyleToButtonType = {
  [ButtonStyle.Primary]: 'button',
  [ButtonStyle.Secondary]: 'button',
  [ButtonStyle.Danger]: 'button',
  [ButtonStyle.Success]: 'button',
  [ButtonStyle.Link]: 'link',
  [ButtonStyle.Premium]: null,
} as const;
export const ButtonStyleToButtonColor = {
  [ButtonStyle.Primary]: 'blue',
  [ButtonStyle.Secondary]: 'gray',
  [ButtonStyle.Danger]: 'red',
  [ButtonStyle.Success]: 'green',
  [ButtonStyle.Link]: null,
  [ButtonStyle.Premium]: null,
} as const;

export interface ButtonContent {
  text: string;
  emoji: ComponentEmojiResolvable;
}

export class ButtonBuilder<
  B extends DiscordButtonBuilder = DiscordButtonBuilder,
>
  extends BaseDiscordBuilder<DiscordButtonBuilder>
  implements DiscordButtonBuilder
{
  get value(): string | null {
    switch (this.data.style) {
      case ButtonStyle.Primary:
      case ButtonStyle.Secondary:
      case ButtonStyle.Success:
      case ButtonStyle.Danger:
        return this.data.custom_id ?? null;

      default:
        return null;
    }
  }
  set value(value: string) {
    this.setValue(value);
  }

  get content(): Optional<ButtonContent, null, null> {
    switch (this.data.style) {
      case ButtonStyle.Primary:
      case ButtonStyle.Secondary:
      case ButtonStyle.Success:
      case ButtonStyle.Danger:
      case ButtonStyle.Link: {
        const { label = null, emoji = null } = this.data;
        return {
          text: label,
          emoji,
        };
      }

      default:
        return null;
    }
  }
  set content(value: Partial<ButtonContent>) {
    this.setContent(value);
  }

  get link(): OptionalValue<string> {
    return this.data.style === ButtonStyle.Link
      ? (this.data.url ?? null)
      : undefined;
  }
  set link(value: string) {
    this.setLink(value);
  }

  get color(): ButtonColor | null {
    switch (this.data.style) {
      case ButtonStyle.Primary:
        return 'blue';
      case ButtonStyle.Secondary:
        return 'gray';
      case ButtonStyle.Success:
        return 'green';
      case ButtonStyle.Danger:
        return 'red';

      default:
        return null;
    }
  }
  set color(value: ButtonColor) {
    this.discordBuilder.setStyle(ButtonColorToButtonStyle[value]);
  }

  get type(): ButtonType {
    if (this.data.style === ButtonStyle.Link) return 'link';
    else return 'button';
  }

  constructor(
    options?: Optional<{
      type: 'link';
      content: Optional<ButtonContent>;
      link: string;
    }>,
  );
  constructor(
    options?: Optional<{
      type: 'button';
      color: ButtonColor;
      content: Optional<ButtonContent>;
      value: string;
    }>,
  );
  constructor(
    options?: Optional<
      | {
          type: 'link';
          content: Optional<ButtonContent>;
          link: string;
        }
      | {
          type: 'button';
          content: Optional<ButtonContent>;
          color: ButtonColor;
          value: string;
        }
    >,
  ) {
    super(new DiscordButtonBuilder(), 'button');

    if (!options) return this;

    if (options.type === 'link') {
      this.discordBuilder.setStyle(ButtonStyle.Link);
      if (options.link) this.setLink(options.link);
    } else if (options.type === 'button') {
      if (options?.color)
        this.discordBuilder.setStyle(ButtonColorToButtonStyle[options.color]);
      if (options?.value) this.setValue(options.value);
    }

    if (options?.content) this.setContent(options.content);
  }

  setColor(color: ButtonColor): this {
    this.discordBuilder.setStyle(ButtonColorToButtonStyle[color]);
    return this;
  }

  setContent(
    content: Partial<{ text: string; emoji: ComponentEmojiResolvable }>,
  ): this {
    if (content.text) this.discordBuilder.setLabel(content.text);
    if (content.emoji) this.discordBuilder.setEmoji(content.emoji);
    return this;
  }

  setLink(link: string): this {
    this.discordBuilder.setURL(link);
    return this;
  }

  setValue(value: string): this {
    this.discordBuilder.setCustomId(value);
    return this;
  }

  setDisabled(): this {
    this.discordBuilder.setDisabled(true);
    return this;
  }
  setEnabled(): this {
    this.discordBuilder.setDisabled(false);
    return this;
  }

  /**
   * @deprecated Not supported at this time.
   */
  setSKUId(skuId: Parameters<B['setSKUId']>[0]) {
    this.discordBuilder.setSKUId(skuId);
    return this;
  }

  /**
   * @deprecated Use {@link ButtonBuilder.setValue} instead.
   */
  setCustomId(customId: Parameters<B['setSKUId']>[0]) {
    this.discordBuilder.setCustomId(customId);
    return this;
  }
  /**
   * @deprecated Use {@link ButtonBuilder.setContent} instead.
   */
  setLabel(label: Parameters<B['setLabel']>[0]) {
    this.discordBuilder.setLabel(label);
    return this;
  }
  /**
   * @deprecated Use {@link ButtonBuilder.setContent} instead.
   */
  setEmoji(emoji: Parameters<B['setEmoji']>[0]) {
    this.discordBuilder.setEmoji(emoji);
    return this;
  }
  /**
   * @deprecated Use {@link ButtonBuilder.setColor} instead.
   */
  setStyle(style: Parameters<B['setStyle']>[0]) {
    this.discordBuilder.setStyle(style);
    return this;
  }
  /**
   * @deprecated Use {@link ButtonBuilder.setLink} instead.
   */
  setURL(url: Parameters<B['setURL']>[0]) {
    this.discordBuilder.setURL(url);
    return this;
  }
}
