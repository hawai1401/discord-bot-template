import {
  MediaGalleryBuilder as DiscordMediaGalleryBuilder,
  MediaGalleryItemBuilder as DiscordMediaGalleryItemBuilder,
} from 'discord.js';
import { BaseDiscordBuilder } from '../baseDiscordBuilder';
import type { Optional, Required } from '@/types';

export type MediaGalleryItem =
  | MediaGalleryItemBuilder
  | Required<ConstructorParameters<typeof MediaGalleryItemBuilder>[0]>;

export class MediaGalleryBuilder<
  B extends DiscordMediaGalleryBuilder = DiscordMediaGalleryBuilder,
>
  extends BaseDiscordBuilder<DiscordMediaGalleryBuilder>
  implements DiscordMediaGalleryBuilder
{
  get medias(): MediaGalleryItemBuilder[] {
    return this.discordBuilder.items.map(
      (item) =>
        new MediaGalleryItemBuilder({
          link: item.data.media?.url,
          description: item.data.description,
          spoiler: item.data.spoiler,
        }),
    );
  }
  set medias(value) {
    this.setMedias(...value);
  }

  constructor(...medias: MediaGalleryItem[]) {
    super(new DiscordMediaGalleryBuilder(), 'gallery');

    this.setMedias(...medias);
  }

  private normalize(
    medias: MediaGalleryItem[],
    options?: Optional<{
      returnDiscordBuilder: false;
    }>,
  ): MediaGalleryItemBuilder[];
  private normalize(
    medias: MediaGalleryItem[],
    options?: Optional<{
      returnDiscordBuilder: true;
    }>,
  ): DiscordMediaGalleryItemBuilder[];
  private normalize(
    medias: MediaGalleryItem[],
    options?: Optional<{
      returnDiscordBuilder: boolean;
    }>,
  ) {
    const mappedMedias = medias.map((media) =>
      media instanceof MediaGalleryItemBuilder
        ? media
        : new MediaGalleryItemBuilder(media),
    );

    return options?.returnDiscordBuilder
      ? mappedMedias.map((media) => media.discordBuilder)
      : mappedMedias;
  }

  addMedias(...medias: MediaGalleryItem[]): this {
    this.discordBuilder.addItems(
      ...this.normalize(medias, { returnDiscordBuilder: true }),
    );
    return this;
  }
  setMedias(...medias: MediaGalleryItem[]): this {
    this.discordBuilder.spliceItems(
      0,
      10,
      ...this.normalize(medias, { returnDiscordBuilder: true }),
    );
    return this;
  }
  clearMedias(): this {
    this.setMedias(...[]);
    return this;
  }

  spliceMedias(
    index: number,
    deleteCount: number,
    ...medias: MediaGalleryItem[]
  ): this {
    this.discordBuilder.spliceItems(
      index,
      deleteCount,
      ...this.normalize(medias, { returnDiscordBuilder: true }),
    );
    return this;
  }

  /**
   * @deprecated Use {@link MediaGalleryBuilder.medias} instead.
   */
  get items() {
    return this.discordBuilder.items;
  }

  /**
   * @deprecated Use {@link MediaGalleryBuilder.addMedias} instead.
   */
  addItems(...items: Parameters<B['addItems']>) {
    this.discordBuilder.addItems(...items);
    return this;
  }
  /**
   * @deprecated Use {@link MediaGalleryBuilder.spliceMedias} instead.
   */
  spliceItems<
    P extends Parameters<B['spliceItems']> = Parameters<B['spliceItems']>,
  >(index: P[0], deleteCount: P[1], ...items: P[2][]) {
    this.discordBuilder.spliceItems(index, deleteCount, items.flat(1));
    return this;
  }
}

export class MediaGalleryItemBuilder implements DiscordMediaGalleryItemBuilder {
  discordBuilder: DiscordMediaGalleryItemBuilder;

  get data(): typeof this.discordBuilder.data {
    return this.discordBuilder.data;
  }

  get link(): string | null {
    return this.data.media?.url ?? null;
  }
  set link(value: string) {
    this.setLink(value);
  }

  get description(): string | null {
    return this.data.description ?? null;
  }
  set description(value: string) {
    this.setDescription(value);
  }

  get spoiler(): boolean | null {
    return this.data.spoiler ?? null;
  }
  set spoiler(value: boolean) {
    this.setSpoiler(value);
  }

  constructor(
    options?: Optional<{
      link: string;
      description: string;
      spoiler: boolean;
    }>,
  ) {
    this.discordBuilder = new DiscordMediaGalleryItemBuilder();

    if (options?.link) this.setLink(options.link);
    if (options?.description) this.setDescription(options.description);
    if (options?.spoiler) this.setSpoiler(options.spoiler);
  }

  setDescription(description: string): this {
    this.discordBuilder.setDescription(description);
    return this;
  }
  clearDescription(): this {
    this.discordBuilder.clearDescription();
    return this;
  }

  setLink(link: string): this {
    this.discordBuilder.setURL(link);
    return this;
  }

  setSpoiler(spoiler: boolean = true): this {
    this.discordBuilder.setSpoiler(spoiler);
    return this;
  }

  toJSON(): ReturnType<typeof this.discordBuilder.toJSON> {
    return this.discordBuilder.toJSON();
  }

  /**
   * @deprecated Use {@link MediaGalleryItemBuilder.setLink} instead.
   */
  setURL(url: Parameters<typeof this.discordBuilder.setURL>[0]) {
    this.discordBuilder.setURL(url);
    return this;
  }
}
