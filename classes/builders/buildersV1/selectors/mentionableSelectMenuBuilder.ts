import { BaseDiscordSelectMenuBuilder } from '@/classes/builders/baseDiscordBuilder';
import {
  MentionableSelectMenuBuilder as DiscordMentionableSelectMenuBuilder,
  SelectMenuDefaultValueType,
  type APISelectMenuDefaultValue,
} from 'discord.js';
import type { UserId } from './userSelectMenuBuilder';
import type { RoleId } from './roleSelectMenuBuilder';
import type { Optional } from '@/types';

export type MentionableId = RoleId | UserId;
export type Mentionable =
  | {
      type: 'role';
      id: RoleId;
    }
  | {
      type: 'user';
      id: UserId;
    };

export class MentionableSelectMenuBuilder<
  B extends DiscordMentionableSelectMenuBuilder =
    DiscordMentionableSelectMenuBuilder,
>
  extends BaseDiscordSelectMenuBuilder<DiscordMentionableSelectMenuBuilder>
  implements DiscordMentionableSelectMenuBuilder
{
  get defaultValues(): Mentionable[] | null {
    return this.data.default_values ?? null;
  }
  set defaultValues(value) {
    if (value) this.setDefaultValues(...value);
    else this.clearDefaultValues();
  }

  get defaultRoles(): RoleId[] | null {
    return (
      this.data.default_values
        ?.filter(
          (defaultValue) =>
            defaultValue.type === SelectMenuDefaultValueType.Role,
        )
        .map((defaultRole) => defaultRole.id) ?? null
    );
  }
  set defaultRoles(value) {
    if (value) this.setDefaultRoles(...value);
    else this.clearDefaultRoles();
  }

  get defaultUsers(): UserId[] | null {
    return (
      this.data.default_values
        ?.filter(
          (defaultValue) =>
            defaultValue.type === SelectMenuDefaultValueType.User,
        )
        .map((defaultUser) => defaultUser.id) ?? null
    );
  }
  set defaultUsers(value) {
    if (value) this.setDefaultUsers(...value);
    else this.clearDefaultUsers();
  }

  constructor(
    options?: Optional<{
      placeholder: string;
      users: UserId[];
      roles: RoleId[];
      defaultValues: Mentionable[];
    }>,
  ) {
    super(new DiscordMentionableSelectMenuBuilder());

    if (options?.placeholder) this.setPlaceholder(options.placeholder);
    if (options?.users) this.setDefaultUsers(...options.users);
    if (options?.roles) this.setDefaultRoles(...options.roles);
    if (options?.defaultValues) this.setDefaultValues(...options.defaultValues);
  }

  private mapMentionables(
    mentionables: Mentionable[],
  ): APISelectMenuDefaultValue<
    SelectMenuDefaultValueType.Role | SelectMenuDefaultValueType.User
  >[] {
    return mentionables.map((mentionable) => ({
      id: mentionable.id,
      type:
        mentionable.type === 'role'
          ? SelectMenuDefaultValueType.Role
          : SelectMenuDefaultValueType.User,
    }));
  }

  addDefaultValues(...defaultValues: Mentionable[]): this;
  /**
   * @deprecated Use {@link Mentionable | Mentionable[]} instead.
   */
  addDefaultValues(...defaultValues: Parameters<B['addDefaultValues']>): this;
  addDefaultValues(
    ...defaultValues: Mentionable[] | Parameters<B['addDefaultValues']>
  ): this {
    this.discordBuilder.addDefaultValues(
      this.mapMentionables(defaultValues.flat(1)),
    );
    return this;
  }

  setDefaultValues(...defaultValues: Mentionable[]): this;
  /**
   * @deprecated Use {@link Mentionable | Mentionable[]} instead.
   */
  setDefaultValues(...defaultValues: Parameters<B['setDefaultValues']>): this;
  setDefaultValues(
    ...defaultValues: Mentionable[] | Parameters<B['setDefaultValues']>
  ): this {
    this.discordBuilder.setDefaultValues(
      this.mapMentionables(defaultValues.flat(1)),
    );
    return this;
  }

  clearDefaultValues(): this {
    this.discordBuilder.setDefaultValues([]);
    return this;
  }

  addDefaultRoles(...roles: RoleId[]): this {
    this.discordBuilder.addDefaultRoles(...roles);
    return this;
  }
  setDefaultRoles(...roles: RoleId[]): this {
    const defaultValues = this.defaultValues;
    const mappedRoles = roles.map((role) => ({
      type: 'role',
      id: role,
    })) as Mentionable[];

    this.discordBuilder.setDefaultValues(
      this.mapMentionables(
        defaultValues
          ? [
              ...defaultValues.filter(
                (defaultValue) => defaultValue.type === 'user',
              ),
              ...mappedRoles,
            ]
          : mappedRoles,
      ),
    );

    return this;
  }
  clearDefaultRoles(): this {
    const defaultValues = this.defaultValues;
    if (!defaultValues) return this;

    this.setDefaultRoles(...[]);

    return this;
  }

  addDefaultUsers(...users: UserId[]): this {
    this.discordBuilder.addDefaultUsers(...users);
    return this;
  }
  setDefaultUsers(...users: UserId[]): this {
    const defaultValues = this.defaultValues;
    const mappedUsers = users.map((user) => ({
      type: 'user',
      id: user,
    })) as Mentionable[];

    this.discordBuilder.setDefaultValues(
      this.mapMentionables(
        defaultValues
          ? [
              ...defaultValues.filter(
                (defaultValue) => defaultValue.type === 'role',
              ),
              ...mappedUsers,
            ]
          : mappedUsers,
      ),
    );

    return this;
  }
  clearDefaultUsers(): this {
    const defaultValues = this.defaultValues;
    if (!defaultValues) return this;

    this.setDefaultUsers(...[]);

    return this;
  }
}
