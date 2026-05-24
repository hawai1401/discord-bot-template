import { TextDisplayBuilder as DiscordTextDisplayBuilder } from 'discord.js';
import { BaseDiscordBuilder } from '../baseDiscordBuilder';
import type { OptionalValue } from '@/types';

export class TextDisplayBuilder
  extends BaseDiscordBuilder<DiscordTextDisplayBuilder>
  implements DiscordTextDisplayBuilder
{
  get content(): string | null {
    return this.data.content ?? null;
  }
  set content(value: string) {
    this.setContent(value);
  }

  constructor(content?: OptionalValue<string>) {
    super(new DiscordTextDisplayBuilder(), 'text');

    if (content) this.setContent(content);
  }

  setContent(content: string): this {
    this.discordBuilder.setContent(content);
    return this;
  }
}
