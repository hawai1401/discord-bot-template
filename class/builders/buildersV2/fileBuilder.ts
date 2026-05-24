import { FileBuilder as DiscordFileBuilder } from 'discord.js';
import { BaseDiscordBuilder } from '../baseDiscordBuilder';
import type { Optional } from '@/types';

export class FileBuilder
  extends BaseDiscordBuilder<DiscordFileBuilder>
  implements DiscordFileBuilder
{
  get link(): string | null {
    return this.data.file?.url ?? null;
  }
  set link(value: string) {
    this.setLink(value);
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
      spoiler: boolean;
    }>,
  ) {
    super(new DiscordFileBuilder(), 'file');

    if (options?.link) this.setLink(options.link);
    if (options?.spoiler) this.setSpoiler(options.spoiler);
  }

  setLink(link: string): this {
    this.discordBuilder.setURL(link);
    return this;
  }

  setSpoiler(spoiler: boolean = true): this {
    this.discordBuilder.setSpoiler(spoiler);
    return this;
  }

  /**
   * @deprecated Use {@link FileBuilder.setLink} instead.
   */
  setURL(url: Parameters<typeof this.discordBuilder.setURL>[0]) {
    this.discordBuilder.setURL(url);
    return this;
  }
}
