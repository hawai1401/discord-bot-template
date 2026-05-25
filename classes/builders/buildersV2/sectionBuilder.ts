import {
  ComponentType,
  SectionBuilder as DiscordSectionBuilder,
  TextDisplayBuilder as DiscordTextDisplayBuilder,
  type APIButtonComponentWithCustomId,
  type APIButtonComponentWithURL,
} from 'discord.js';
import { BaseDiscordBuilder } from '../baseDiscordBuilder';
import {
  ButtonBuilder,
  ButtonStyleToButtonColor,
  ButtonStyleToButtonType,
} from '../buildersV1/buttonBuilder';
import { ThumbnailBuilder } from './thumbnailBuilder';
import { TextDisplayBuilder } from './textDisplayBuilder';
import type { Optional, Required } from '@/types';

export type TextDisplayItem =
  | TextDisplayBuilder
  | Required<ConstructorParameters<typeof TextDisplayBuilder>[0]>;

export type SectionAccessory = ButtonBuilder | ThumbnailBuilder;

// @ts-expect-error It uses the exact proprety of the discord builder.
export class SectionBuilder<
  B extends DiscordSectionBuilder = DiscordSectionBuilder,
>
  extends BaseDiscordBuilder<DiscordSectionBuilder>
  implements DiscordSectionBuilder
{
  get components(): typeof this.discordBuilder.components {
    return this.discordBuilder.components;
  }

  get sectionAccessory(): SectionAccessory | null {
    const accessory = this.data.accessory;
    if (!accessory) return null;

    if (accessory.type === ComponentType.Button) {
      const buttonType = ButtonStyleToButtonType[accessory.style];
      if (!buttonType) return null;

      if (buttonType === 'link') {
        const {
          label: text,
          emoji,
          url: link,
        } = accessory as APIButtonComponentWithURL;
        return new ButtonBuilder({
          type: 'link',
          content: { text, emoji },
          link,
        });
      } else {
        const {
          label: text,
          emoji,
          custom_id: value,
        } = accessory as APIButtonComponentWithCustomId;
        return new ButtonBuilder({
          type: 'button',
          color: ButtonStyleToButtonColor[accessory.style],
          content: { text, emoji },
          value,
        });
      }
    } else if (accessory.type === ComponentType.Thumbnail) {
      const {
        description,
        media: { url: link },
        spoiler,
      } = accessory;
      return new ThumbnailBuilder({ description, link, spoiler });
    }

    return null;
  }
  set sectionAccessory(value: SectionAccessory) {
    this.setAccessory(value);
  }

  get texts(): TextDisplayBuilder[] | null {
    return (
      this.data.components?.map(
        (component) => new TextDisplayBuilder(component.content),
      ) ?? null
    );
  }

  constructor(
    options?: Optional<{
      accessory: SectionAccessory;
      texts: TextDisplayItem[];
    }>,
  ) {
    super(new DiscordSectionBuilder(), 'section');

    if (options?.accessory) this.setAccessory(options.accessory);
    if (options?.texts) this.setContents(...options.texts);
  }

  private normalize(
    texts: TextDisplayItem[],
    options?: Optional<{
      returnDiscordBuilder: false;
    }>,
  ): TextDisplayBuilder[];
  private normalize(
    texts: TextDisplayItem[],
    options?: Optional<{
      returnDiscordBuilder: true;
    }>,
  ): DiscordTextDisplayBuilder[];
  private normalize(
    texts: TextDisplayItem[],
    options?: Optional<{
      returnDiscordBuilder: boolean;
    }>,
  ) {
    const mappedTexts = texts.map((text) =>
      text instanceof TextDisplayBuilder ? text : new TextDisplayBuilder(text),
    );

    return options?.returnDiscordBuilder
      ? mappedTexts.map((text) => text.discordBuilder)
      : mappedTexts;
  }

  addContents(...texts: TextDisplayItem[]): this {
    this.discordBuilder.addTextDisplayComponents(
      this.normalize(texts, { returnDiscordBuilder: true }),
    );
    return this;
  }
  setContents(...texts: TextDisplayItem[]): this {
    this.discordBuilder.spliceTextDisplayComponents(
      0,
      3,
      this.normalize(texts, { returnDiscordBuilder: true }),
    );
    return this;
  }
  clearContents(): this {
    this.setContents(...[]);
    return this;
  }

  spliceContents(
    index: number,
    deleteCount: number,
    ...texts: TextDisplayItem[]
  ): this {
    this.discordBuilder.spliceTextDisplayComponents(
      index,
      deleteCount,
      this.normalize(texts, { returnDiscordBuilder: true }),
    );
    return this;
  }

  setAccessory(accessory: SectionAccessory): this {
    if (accessory instanceof ButtonBuilder)
      this.discordBuilder.setButtonAccessory(accessory.discordBuilder);
    else this.discordBuilder.setThumbnailAccessory(accessory.discordBuilder);

    return this;
  }

  /**
   * @deprecated Use {@link SectionBuilder.sectionAccessory} instead.
   */
  get accessory() {
    return this.discordBuilder.accessory;
  }

  /**
   * @deprecated Use {@link SectionBuilder.setAccessory} instead.
   */
  setButtonAccessory(accessory: Parameters<B['setButtonAccessory']>[0]) {
    this.discordBuilder.setButtonAccessory(accessory);
    return this;
  }
  /**
   * @deprecated Use {@link SectionBuilder.setAccessory} instead.
   */
  setThumbnailAccessory(accessory: Parameters<B['setThumbnailAccessory']>[0]) {
    this.discordBuilder.setThumbnailAccessory(accessory);
    return this;
  }
  /**
   * @deprecated Use {@link SectionBuilder.addContents} instead.
   */
  addTextDisplayComponents(
    ...components: Parameters<B['addTextDisplayComponents']>
  ) {
    this.discordBuilder.addTextDisplayComponents(...components);
    return this;
  }
  /**
   * @deprecated Use {@link SectionBuilder.spliceContents} instead.
   */
  spliceTextDisplayComponents<
    P extends Parameters<B['spliceTextDisplayComponents']> = Parameters<
      B['spliceTextDisplayComponents']
    >,
  >(index: P[0], deleteCount: P[1], ...components: P[2][]) {
    this.discordBuilder.spliceTextDisplayComponents(
      index,
      deleteCount,
      ...components.flat(1),
    );
    return this;
  }
}
