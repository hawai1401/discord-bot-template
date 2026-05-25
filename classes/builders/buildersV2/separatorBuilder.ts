import {
  SeparatorBuilder as DiscordSeparatorBuilder,
  SeparatorSpacingSize,
} from 'discord.js';
import { BaseDiscordBuilder } from '../baseDiscordBuilder';
import type { Optional } from '@/types';

export type SeparatorSize = keyof typeof SeparatorSpacingSize;

export const SeparatorSpacingSizeToSeparatorSize: Record<
  SeparatorSpacingSize,
  SeparatorSize
> = {
  [SeparatorSpacingSize.Small]: 'Small',
  [SeparatorSpacingSize.Large]: 'Large',
} as const;

export class SeparatorBuilder
  extends BaseDiscordBuilder<DiscordSeparatorBuilder>
  implements DiscordSeparatorBuilder
{
  get size(): SeparatorSize | null {
    return this.data.spacing
      ? SeparatorSpacingSizeToSeparatorSize[this.data.spacing]
      : null;
  }
  set size(value: SeparatorSize) {
    this.setSize(value);
  }

  get visible(): boolean | null {
    return this.data.divider ?? null;
  }
  set visible(value: boolean) {
    if (value) this.setVisible();
    else this.setInvisible();
  }

  constructor(
    options?: Optional<{
      size: SeparatorSize;
      visible: boolean;
    }>,
  ) {
    super(new DiscordSeparatorBuilder(), 'separator');

    if (options?.size) this.setSize(options?.size);

    if (options?.visible === false) this.setInvisible();
    else this.setVisible();
  }

  setVisible(): this {
    this.discordBuilder.setDivider(true);
    return this;
  }
  setInvisible(): this {
    this.discordBuilder.setDivider(false);
    return this;
  }

  setSize(size: SeparatorSize): this {
    this.discordBuilder.setSpacing(SeparatorSpacingSize[size]);
    return this;
  }
  clearSize(): this {
    this.discordBuilder.clearSpacing();
    return this;
  }

  /**
   * @deprecated Use {@link SeparatorBuilder.setVisible} instead.
   */
  setDivider(divider?: Parameters<typeof this.discordBuilder.setDivider>[0]) {
    this.discordBuilder.setDivider(divider);
    return this;
  }
  /**
   * @deprecated Use {@link SeparatorBuilder.setSize} instead.
   */
  setSpacing(spacing: SeparatorSpacingSize) {
    this.discordBuilder.setSpacing(spacing);
    return this;
  }
  /**
   * @deprecated Use {@link SeparatorBuilder.clearSize} instead.
   */
  clearSpacing() {
    this.discordBuilder.clearSpacing();
    return this;
  }
}
