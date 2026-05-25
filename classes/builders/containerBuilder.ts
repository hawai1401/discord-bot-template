import {
  ContainerBuilder as DiscordContainerBuilder,
  ActionRowBuilder,
  type RGBTuple,
  type APIActionRowComponent,
  type APIComponentInMessageActionRow,
} from 'discord.js';
import type {
  MessageActionRowComponentBuilder,
  RestOrArray,
} from '@discordjs/builders';
import {
  BaseDiscordBuilder,
  type ComponentKindMap,
} from './baseDiscordBuilder';
import {
  FileBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
  SectionBuilder,
  SeparatorBuilder,
  TextDisplayBuilder,
  ThumbnailBuilder,
  type AnyComponentV2Builder,
} from './buildersV2';
import {
  ButtonBuilder,
  type AnyComponentV1Builder,
  type AnySelectorBuilder,
} from './buildersV1';
import type { Required } from '@/types';

export const BaseEmbedColors = {
  success: 7929736,
  neutral: 7929791,
  warn: 16697403,
  error: 16669789,
} as const;
export type ContainerBuilderColor =
  | keyof typeof BaseEmbedColors
  | RGBTuple
  | number;

export type AnyComponentBuilder = AnyComponentV1Builder | AnyComponentV2Builder;

export class ContainerBuilder
  extends BaseDiscordBuilder<DiscordContainerBuilder>
  implements DiscordContainerBuilder
{
  get components(): typeof this.discordBuilder.components {
    return this.discordBuilder.components;
  }
  get size(): number {
    return this.discordBuilder.components.length;
  }

  constructor(
    color?: ContainerBuilderColor,
    ...components: Exclude<AnyComponentBuilder, ThumbnailBuilder>[]
  ) {
    super(new DiscordContainerBuilder(), 'container');

    if (color)
      this.discordBuilder.setAccentColor(
        typeof color === 'string' ? BaseEmbedColors[color] : color,
      );

    this.addComponents(...components);
  }

  setColor(color: ContainerBuilderColor): this {
    this.discordBuilder.setAccentColor(
      typeof color === 'string' ? BaseEmbedColors[color] : color,
    );
    return this;
  }
  clearColor(): this {
    this.discordBuilder.clearAccentColor();
    return this;
  }

  setSpoiler(spoiler: boolean = true): this {
    this.discordBuilder.setSpoiler(spoiler);
    return this;
  }

  addSeparators(
    ...separators: (
      | Required<ConstructorParameters<typeof SeparatorBuilder>[0]>
      | SeparatorBuilder
    )[]
  ): this {
    this.discordBuilder.addSeparatorComponents(
      separators.map(
        (separator) =>
          (separator instanceof SeparatorBuilder
            ? separator
            : new SeparatorBuilder(separator)
          ).discordBuilder,
      ),
    );
    return this;
  }

  addTexts(
    ...texts: (
      | Required<ConstructorParameters<typeof TextDisplayBuilder>[0]>
      | TextDisplayBuilder
    )[]
  ): this {
    this.discordBuilder.addTextDisplayComponents(
      texts.map(
        (text) =>
          (text instanceof TextDisplayBuilder
            ? text
            : new TextDisplayBuilder(text)
          ).discordBuilder,
      ),
    );
    return this;
  }

  addButtons(
    ...buttons: (
      | Required<ConstructorParameters<typeof ButtonBuilder>[0]>
      | ButtonBuilder
    )[]
  ): this {
    const mappedButtons = buttons.map((button) =>
      button instanceof ButtonBuilder ? button : new ButtonBuilder(button),
    );
    const buttonChunks: ButtonBuilder[][] = [];
    for (let i = 0; i < mappedButtons.length; i += 5)
      buttonChunks.push(mappedButtons.slice(i, i + 5));

    this.discordBuilder.addActionRowComponents(
      buttonChunks.map((chunk) =>
        new ActionRowBuilder<
          (typeof chunk)[0]['discordBuilder']
        >().addComponents(chunk.map((button) => button.discordBuilder)),
      ),
    );
    return this;
  }

  addSections(
    ...sections: (
      | Required<ConstructorParameters<typeof SectionBuilder>[0]>
      | SectionBuilder
    )[]
  ): this {
    this.discordBuilder.addSectionComponents(
      sections.map(
        (section) =>
          (section instanceof SectionBuilder
            ? section
            : new SectionBuilder(section)
          ).discordBuilder,
      ),
    );
    return this;
  }

  addMedias(
    ...medias: (
      | Required<ConstructorParameters<typeof MediaGalleryItemBuilder>[0]>
      | MediaGalleryItemBuilder
    )[]
  ): this {
    const mappedMedias = medias.map((media) =>
      media instanceof MediaGalleryItemBuilder
        ? media
        : new MediaGalleryItemBuilder(media),
    );
    const mediaChunks: MediaGalleryItemBuilder[][] = [];
    for (let i = 0; i < mappedMedias.length; i += 10)
      mediaChunks.push(mappedMedias.slice(i, i + 10));

    this.discordBuilder.addMediaGalleryComponents(
      mediaChunks.map(
        (chunk) => new MediaGalleryBuilder(...chunk).discordBuilder,
      ),
    );
    return this;
  }
  addMediaGalleries(
    ...galleries: (
      | Required<ConstructorParameters<typeof MediaGalleryBuilder>>
      | MediaGalleryBuilder
    )[]
  ): this {
    this.discordBuilder.addMediaGalleryComponents(
      galleries.map(
        (gallery) =>
          (gallery instanceof MediaGalleryBuilder
            ? gallery
            : new MediaGalleryBuilder(...gallery)
          ).discordBuilder,
      ),
    );
    return this;
  }

  addFiles(
    ...files: (
      | Required<ConstructorParameters<typeof FileBuilder>[0]>
      | FileBuilder
    )[]
  ): this {
    this.discordBuilder.addFileComponents(
      files.map(
        (file) =>
          (file instanceof FileBuilder ? file : new FileBuilder(file))
            .discordBuilder,
      ),
    );
    return this;
  }

  addSelectMenus(...selectors: AnySelectorBuilder[]): this {
    this.discordBuilder.addActionRowComponents(
      selectors.map((selector) =>
        new ActionRowBuilder<
          (typeof selector)['discordBuilder']
        >().addComponents(selector.discordBuilder),
      ),
    );
    return this;
  }

  addComponents(
    ...components: Exclude<AnyComponentBuilder, ThumbnailBuilder>[]
  ): this {
    const mappedForDiscord = components.map((component) => {
      switch (component.kind) {
        case 'button':
        case 'selector': {
          type TargetDiscordBuilder = ComponentKindMap[typeof component.kind];

          return new ActionRowBuilder<TargetDiscordBuilder>().addComponents(
            component.discordBuilder as TargetDiscordBuilder,
          );
        }

        case 'section':
        case 'text':
        case 'separator':
        case 'gallery':
        case 'file': {
          type TargetDiscordBuilder = ComponentKindMap[typeof component.kind];

          return component.discordBuilder as TargetDiscordBuilder;
        }

        default:
          throw new Error(`Unhandled component`);
      }
    });

    this.discordBuilder.spliceComponents(this.size - 1, 0, ...mappedForDiscord);

    return this;
  }

  spliceComponents(
    index: number,
    deleteCount: number,
    ...components: Exclude<AnyComponentBuilder, ThumbnailBuilder>[]
  ): this;
  /**
   * @deprecated Use {@link AnyComponentBuilder | AnyComponentBuilder[]} instead.
   */
  spliceComponents(
    index: number,
    deleteCount: number,
    ...components: Parameters<typeof this.discordBuilder.spliceComponents>[2][]
  ): this;
  spliceComponents(
    index: number,
    deleteCount: number,
    ...components:
      | Parameters<typeof this.discordBuilder.spliceComponents>[2][]
      | Exclude<AnyComponentBuilder, ThumbnailBuilder>[]
  ): this {
    if (components.length === 0) {
      this.discordBuilder.spliceComponents(index, deleteCount);
      return this;
    }

    const isDiscordBuilders = !('discordBuilder' in components[0]!);

    if (isDiscordBuilders) {
      this.discordBuilder.spliceComponents(
        index,
        deleteCount,
        ...(
          components as Parameters<
            typeof this.discordBuilder.spliceComponents
          >[2][]
        ).flat(1),
      );
      return this;
    }

    const mappedForDiscord = (
      components as Exclude<AnyComponentBuilder, ThumbnailBuilder>[]
    ).map((component) => {
      switch (component.kind) {
        case 'button':
        case 'selector': {
          type TargetDiscordBuilder = ComponentKindMap[typeof component.kind];

          return new ActionRowBuilder<TargetDiscordBuilder>().addComponents(
            component.discordBuilder as TargetDiscordBuilder,
          );
        }

        case 'section':
        case 'text':
        case 'separator':
        case 'gallery':
        case 'file': {
          type TargetDiscordBuilder = ComponentKindMap[typeof component.kind];

          return component.discordBuilder as TargetDiscordBuilder;
        }

        default:
          throw new Error(`Unhandled component`);
      }
    });

    this.discordBuilder.spliceComponents(
      index,
      deleteCount,
      ...mappedForDiscord,
    );

    return this;
  }

  popComponents(): this {
    this.discordBuilder.spliceComponents(this.components.length - 1, 1);
    return this;
  }
  shiftComponents(): this {
    this.discordBuilder.spliceComponents(0, 1);
    return this;
  }

  /**
   * @deprecated Use {@link ContainerBuilder.addFile} instead.
   */
  addFileComponents(
    ...components: Parameters<typeof this.discordBuilder.addFileComponents>
  ) {
    this.discordBuilder.addFileComponents(...components);
    return this;
  }
  /**
   * @deprecated Use {@link ContainerBuilder.addSeparator} instead.
   */
  addSeparatorComponents(
    ...components: Parameters<typeof this.discordBuilder.addSeparatorComponents>
  ) {
    this.discordBuilder.addSeparatorComponents(...components);
    return this;
  }
  /**
   * @deprecated Use {@link ContainerBuilder.addMedia} instead.
   */
  addMediaGalleryComponents(
    ...components: Parameters<
      typeof this.discordBuilder.addMediaGalleryComponents
    >
  ) {
    this.discordBuilder.addMediaGalleryComponents(...components);
    return this;
  }
  /**
   * @deprecated Use {@link ContainerBuilder.addTexts} instead.
   */
  addTextDisplayComponents(
    ...components: Parameters<
      typeof this.discordBuilder.addTextDisplayComponents
    >
  ) {
    this.discordBuilder.addTextDisplayComponents(...components);
    return this;
  }
  /**
   * @deprecated Use {@link ContainerBuilder.clearColor} instead.
   */
  clearAccentColor() {
    this.discordBuilder.clearAccentColor();
    return this;
  }
  /**
   * @deprecated Use {@link ContainerBuilder.setColor} instead.
   */
  setAccentColor(
    color?: Parameters<typeof this.discordBuilder.setAccentColor>[0],
  ) {
    this.discordBuilder.setAccentColor(color);
    return this;
  }
  /**
   * @deprecated Use {@link ContainerBuilder.addSection} instead.
   */
  addSectionComponents(
    ...components: Parameters<typeof this.discordBuilder.addSectionComponents>
  ) {
    this.discordBuilder.addSectionComponents(...components);
    return this;
  }
  /**
   * @deprecated Use {@link ContainerBuilder.addButtons} or {@link ContainerBuilder.addSelectMenu} instead.
   */
  addActionRowComponents<
    ComponentType extends MessageActionRowComponentBuilder,
  >(
    ...components: RestOrArray<
      | ActionRowBuilder<ComponentType>
      | APIActionRowComponent<APIComponentInMessageActionRow>
      | ((
          builder: ActionRowBuilder<ComponentType>,
        ) => ActionRowBuilder<ComponentType>)
    >
  ) {
    this.discordBuilder.addActionRowComponents<ComponentType>(...components);
    return this;
  }
}
