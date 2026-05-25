import { BaseDiscordSelectMenuBuilder } from '@/classes/builders/baseDiscordBuilder';
import type { Optional } from '@/types';
import {
  ChannelType as DiscordChannelType,
  ChannelSelectMenuBuilder as DiscordChannelSelectMenuBuilder,
  type Snowflake,
} from 'discord.js';

export type ChannelId = Snowflake;
export type ChannelType = keyof typeof DiscordChannelType;

export class ChannelSelectMenuBuilder<
  B extends DiscordChannelSelectMenuBuilder = DiscordChannelSelectMenuBuilder,
>
  extends BaseDiscordSelectMenuBuilder<DiscordChannelSelectMenuBuilder>
  implements DiscordChannelSelectMenuBuilder
{
  get types(): ChannelType[] | null {
    return this.data.channel_types
      ? (Object.keys(this.data.channel_types) as ChannelType[])
      : null;
  }
  set types(value) {
    if (value) this.setTypes(...value);
    else this.clearTypes();
  }

  get defaultValues(): ChannelId[] | null {
    return this.data.default_values
      ? this.data.default_values.map((defaultValue) => defaultValue.id)
      : null;
  }
  set defaultValues(value) {
    if (value) this.setDefaultValues(...value);
    else this.clearDefaultValues();
  }

  constructor(
    options?: Optional<{
      placeholder: string;
      types: ChannelType[];
      defaultValues: ChannelId[];
    }>,
  ) {
    super(new DiscordChannelSelectMenuBuilder());

    if (options?.placeholder) this.setPlaceholder(options.placeholder);
    if (options?.types) this.setTypes(...options.types);
    if (options?.defaultValues) this.setDefaultValues(...options.defaultValues);
  }

  addTypes(...types: ChannelType[]): this {
    this.discordBuilder.addChannelTypes(
      types.map((type) => DiscordChannelType[type]),
    );
    return this;
  }
  setTypes(...types: ChannelType[]): this {
    this.discordBuilder.setChannelTypes(
      types.map((type) => DiscordChannelType[type]),
    );
    return this;
  }
  clearTypes(): this {
    this.setTypes(...[]);
    return this;
  }

  addDefaultValues(...channels: ChannelId[]): this {
    this.discordBuilder.addDefaultChannels(...channels);
    return this;
  }
  setDefaultValues(...channels: ChannelId[]): this {
    this.discordBuilder.setDefaultChannels(...channels);
    return this;
  }
  clearDefaultValues(): this {
    this.setDefaultValues(...[]);
    return this;
  }

  /**
   * @deprecated Use {@link ChannelSelectMenuBuilder.addTypes} instead.
   */
  addChannelTypes(...types: Parameters<B['addChannelTypes']>) {
    this.discordBuilder.addChannelTypes(...types);
    return this;
  }
  /**
   * @deprecated Use {@link ChannelSelectMenuBuilder.setTypes} instead.
   */
  setChannelTypes(...types: Parameters<B['setChannelTypes']>) {
    this.discordBuilder.setChannelTypes(...types);
    return this;
  }
  /**
   * @deprecated Use {@link ChannelSelectMenuBuilder.addDefaultValues} instead.
   */
  addDefaultChannels(...channels: Parameters<B['addDefaultChannels']>) {
    this.discordBuilder.addDefaultChannels(...channels);
    return this;
  }
  /**
   * @deprecated Use {@link ChannelSelectMenuBuilder.setDefaultValues} instead.
   */
  setDefaultChannels(...channels: Parameters<B['setDefaultChannels']>) {
    this.discordBuilder.setDefaultChannels(...channels);
    return this;
  }
}
