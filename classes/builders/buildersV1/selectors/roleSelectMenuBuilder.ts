import { BaseDiscordSelectMenuBuilder } from '@/classes/builders/baseDiscordBuilder';
import type { Optional } from '@/types';
import {
  RoleSelectMenuBuilder as DiscordRoleSelectMenuBuilder,
  type Snowflake,
} from 'discord.js';

export type RoleId = Snowflake;

export class RoleSelectMenuBuilder<
  B extends DiscordRoleSelectMenuBuilder = DiscordRoleSelectMenuBuilder,
>
  extends BaseDiscordSelectMenuBuilder<DiscordRoleSelectMenuBuilder>
  implements DiscordRoleSelectMenuBuilder
{
  get defaultValues(): RoleId[] | null {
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
      defaultValues: RoleId[];
    }>,
  ) {
    super(new DiscordRoleSelectMenuBuilder());

    if (options?.placeholder) this.setPlaceholder(options.placeholder);
    if (options?.defaultValues) this.setDefaultValues(...options.defaultValues);
  }

  addDefaultValues(...roles: RoleId[]): this {
    this.discordBuilder.addDefaultRoles(...roles);
    return this;
  }
  setDefaultValues(...roles: RoleId[]): this {
    this.discordBuilder.setDefaultRoles(...roles);
    return this;
  }
  clearDefaultValues(): this {
    this.setDefaultValues(...[]);
    return this;
  }

  /**
   * @deprecated Use {@link RoleSelectMenuBuilder.addDefaultValues} instead.
   */
  addDefaultRoles(...roles: Parameters<B['addDefaultRoles']>) {
    this.discordBuilder.addDefaultRoles(...roles);
    return this;
  }
  /**
   * @deprecated Use {@link RoleSelectMenuBuilder.setDefaultValues} instead.
   */
  setDefaultRoles(...roles: Parameters<B['setDefaultRoles']>) {
    this.discordBuilder.setDefaultRoles(...roles);
    return this;
  }
}
