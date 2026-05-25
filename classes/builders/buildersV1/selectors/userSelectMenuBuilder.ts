import { BaseDiscordSelectMenuBuilder } from '@/classes/builders/baseDiscordBuilder';
import {
  UserSelectMenuBuilder as DiscordUserSelectMenuBuilder,
  type Snowflake,
} from 'discord.js';

export type UserId = Snowflake;

export class UserSelectMenuBuilder<
  B extends DiscordUserSelectMenuBuilder = DiscordUserSelectMenuBuilder,
>
  extends BaseDiscordSelectMenuBuilder<DiscordUserSelectMenuBuilder>
  implements DiscordUserSelectMenuBuilder
{
  get defaultValues(): UserId[] | null {
    return this.data.default_values
      ? this.data.default_values.map((defaultValue) => defaultValue.id)
      : null;
  }
  set defaultValues(value) {
    if (value) this.setDefaultValues(...value);
    else this.clearDefaultValues();
  }

  constructor(...defaultValues: UserId[]) {
    super(new DiscordUserSelectMenuBuilder());

    this.setDefaultValues(...defaultValues);
  }

  addDefaultValues(...users: UserId[]): this {
    this.discordBuilder.addDefaultUsers(...users);
    return this;
  }
  setDefaultValues(...users: UserId[]): this {
    this.discordBuilder.setDefaultUsers(...users);
    return this;
  }
  clearDefaultValues(): this {
    this.setDefaultValues(...[]);
    return this;
  }

  /**
   * @deprecated Use {@link UserSelectMenuBuilder.addDefaultValues} instead.
   */
  addDefaultUsers(...users: Parameters<B['addDefaultUsers']>) {
    this.discordBuilder.addDefaultUsers(...users);
    return this;
  }
  /**
   * @deprecated Use {@link UserSelectMenuBuilder.setDefaultValues} instead.
   */
  setDefaultUsers(...users: Parameters<B['setDefaultUsers']>) {
    this.discordBuilder.setDefaultUsers(...users);
    return this;
  }
}
