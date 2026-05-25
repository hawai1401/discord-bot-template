import { ThumbnailBuilder as DiscordThumbnailBuilder } from 'discord.js';
import { BaseDiscordBuilder } from '../baseDiscordBuilder';
import type { Optional } from '@/types';

export class ThumbnailBuilder
  extends BaseDiscordBuilder<DiscordThumbnailBuilder>
  implements DiscordThumbnailBuilder
{
  constructor(
    options?: Optional<{
      link: string;
      description: string;
      spoiler: boolean;
    }>,
  ) {
    super(new DiscordThumbnailBuilder(), 'thumbail');

    if (options?.link) this.setLink(options?.link);
    if (options?.description) this.setDescription(options?.description);
    if (options?.spoiler) this.setSpoiler(options?.spoiler);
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
    // ThumbnailBuilder dans discord.js n'a pas setImage. Il utilise .data.url
    // @ts-expect-error accessing internal data
    this.discordBuilder.data.url = link;
    return this;
  }

  setSpoiler(spoiler: boolean = true): this {
    this.discordBuilder.setSpoiler(spoiler);
    return this;
  }

  /**
   * @deprecated Use {@link ThumbnailBuilder.setLink} instead.
   */
  setImage(link: string) {
    // @ts-expect-error accessing internal data
    this.discordBuilder.data.url = link;
    return this;
  }
}
