import type {
  APIBaseComponent,
  ButtonBuilder,
  ChannelSelectMenuBuilder,
  ComponentBuilder,
  ContainerBuilder,
  FileBuilder,
  MediaGalleryBuilder,
  MentionableSelectMenuBuilder,
  RoleSelectMenuBuilder,
  SectionBuilder,
  SeparatorBuilder,
  StringSelectMenuBuilder,
  TextDisplayBuilder,
  ThumbnailBuilder,
  UserSelectMenuBuilder,
} from 'discord.js';

export type ComponentKind = keyof ComponentKindMap;

export type ComponentKindMap = {
  button: ButtonBuilder;
  selector: AnyDiscordSelectorBuilder;
  file: FileBuilder;
  gallery: MediaGalleryBuilder;
  section: SectionBuilder;
  separator: SeparatorBuilder;
  text: TextDisplayBuilder;
  thumbail: ThumbnailBuilder;
  container: ContainerBuilder;
};

export abstract class BaseDiscordBuilder<
  T extends ComponentBuilder,
> implements ComponentBuilder<
  Partial<APIBaseComponent<Exclude<T['data']['type'], undefined>>>
> {
  get data(): T['data'] &
    Partial<APIBaseComponent<Exclude<T['data']['type'], undefined>>> {
    return this.discordBuilder.data as T['data'] &
      Partial<APIBaseComponent<Exclude<T['data']['type'], undefined>>>;
  }

  get id(): number | null {
    return this.data.id ?? null;
  }
  set id(value) {
    if (value) this.setId(value);
    else this.clearId();
  }

  constructor(
    public discordBuilder: T,
    readonly kind: ComponentKind,
  ) {}

  setId(id: number): this {
    this.discordBuilder.setId(id);
    return this;
  }
  clearId(): this {
    this.discordBuilder.clearId();
    return this;
  }

  toJSON(): ReturnType<T['toJSON']> {
    return this.discordBuilder.toJSON() as ReturnType<T['toJSON']>;
  }
}

export type AnyDiscordSelectorBuilder =
  | ChannelSelectMenuBuilder
  | RoleSelectMenuBuilder
  | UserSelectMenuBuilder
  | StringSelectMenuBuilder
  | MentionableSelectMenuBuilder;

export abstract class BaseDiscordSelectMenuBuilder<
  T extends AnyDiscordSelectorBuilder,
> {
  get data(): T['data'] {
    return this.discordBuilder.data;
  }

  get id(): number | null {
    return this.data.id ?? null;
  }
  set id(value) {
    if (value) this.setId(value);
    else this.clearId();
  }

  get placeholder(): string | null {
    return this.discordBuilder.data.placeholder ?? null;
  }
  set placeholder(value) {
    if (value) this.setPlaceholder(value);
    else this.clearPlaceholder();
  }

  get value(): string | null {
    return this.data.custom_id ?? null;
  }
  set value(value: string) {
    this.setValue(value);
  }

  readonly kind: ComponentKind = 'selector';

  constructor(public discordBuilder: T) {}

  setId(id: number): this {
    this.discordBuilder.setId(id);
    return this;
  }
  clearId(): this {
    this.discordBuilder.clearId();
    return this;
  }

  setPlaceholder(placeholder: string): this {
    this.discordBuilder.setPlaceholder(placeholder);
    return this;
  }
  clearPlaceholder(): this {
    this.setPlaceholder('');
    return this;
  }

  setMinValues(minValues: number): this {
    this.discordBuilder.setMinValues(minValues);
    return this;
  }
  clearMinValues(): this {
    this.discordBuilder.setMinValues(1);
    return this;
  }

  setMaxValues(maxValues: number): this {
    this.discordBuilder.setMaxValues(maxValues);
    return this;
  }
  clearMaxValues(): this {
    this.discordBuilder.setMaxValues(1);
    return this;
  }

  setValue(value: string): this {
    this.discordBuilder.setCustomId(value);
    return this;
  }

  setRequired(): this {
    this.discordBuilder.setRequired(true);
    this.setMinValues(1);
    return this;
  }
  setOptional(): this {
    this.discordBuilder.setRequired(false);
    this.setMinValues(0);
    return this;
  }

  setDisabled(): this {
    this.discordBuilder.setDisabled(true);
    return this;
  }
  setEnabled(): this {
    this.discordBuilder.setDisabled(false);
    return this;
  }

  toJSON(): ReturnType<T['toJSON']> {
    return this.discordBuilder.toJSON() as ReturnType<T['toJSON']>;
  }

  /**
   * @deprecated Use {@link setValue} instead.
   */
  setCustomId(customId: Parameters<T['setCustomId']>[0]) {
    this.discordBuilder.setCustomId(customId);
    return this;
  }
}
