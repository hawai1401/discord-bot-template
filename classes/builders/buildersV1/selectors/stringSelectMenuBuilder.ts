import { BaseDiscordSelectMenuBuilder } from '@/classes/builders/baseDiscordBuilder';
import type { Optional, Partial, Required } from '@/types';
import {
  StringSelectMenuBuilder as DiscordStringSelectMenuBuilder,
  StringSelectMenuOptionBuilder as DiscordStringSelectMenuOptionBuilder,
  type ComponentEmojiResolvable,
} from 'discord.js';

export type StringSelectMenuValue =
  | StringSelectMenuOptionBuilder
  | Required<ConstructorParameters<typeof StringSelectMenuOptionBuilder>[0]>;

export class StringSelectMenuBuilder<
  B extends DiscordStringSelectMenuBuilder = DiscordStringSelectMenuBuilder,
>
  extends BaseDiscordSelectMenuBuilder<DiscordStringSelectMenuBuilder>
  implements DiscordStringSelectMenuBuilder
{
  get values(): StringSelectMenuOptionBuilder[] {
    return this.discordBuilder.options.map(
      (option) =>
        new StringSelectMenuOptionBuilder({
          content: {
            text: option.data.label,
            emoji: option.data.emoji,
            description: option.data.description,
          },
          value: option.data.value,
          default: option.data.default,
        }),
    );
  }
  set values(value) {
    this.setValues(...value);
  }

  get defaultValues(): StringSelectMenuOptionBuilder[] {
    return this.discordBuilder.options
      .filter((option) => option.data.default ?? false)
      .map(
        (option) =>
          new StringSelectMenuOptionBuilder({
            content: {
              text: option.data.label ?? null,
              emoji: option.data.emoji ?? null,
              description: option.data.description ?? null,
            },
            value: option.data.value,
            default: option.data.default ?? false,
          }),
      );
  }
  set defaultValues(value) {
    this.setDefaultValues(...value);
  }

  constructor(
    options?: Optional<{
      placeholder: string;
      values: StringSelectMenuValue[];
      defaultValues: StringSelectMenuValue[];
    }>,
  ) {
    super(new DiscordStringSelectMenuBuilder());

    if (options?.placeholder) this.setPlaceholder(options.placeholder);
    if (options?.values) this.setValues(...this.normalize(options.values));
    if (options?.defaultValues)
      this.setDefaultValues(
        ...this.normalize(options.defaultValues, { setDefault: true }),
      );
  }

  private normalize(
    values: StringSelectMenuValue[],
    options?: Optional<{
      setDefault: boolean;
      returnDiscordBuilder: false;
    }>,
  ): StringSelectMenuOptionBuilder[];
  private normalize(
    values: StringSelectMenuValue[],
    options?: Optional<{
      setDefault: boolean;
      returnDiscordBuilder: true;
    }>,
  ): DiscordStringSelectMenuOptionBuilder[];
  private normalize(
    values: StringSelectMenuValue[],
    options?: Optional<{
      setDefault: boolean;
      returnDiscordBuilder: boolean;
    }>,
  ) {
    let mappedValues = values.map((value) =>
      value instanceof StringSelectMenuOptionBuilder
        ? value
        : new StringSelectMenuOptionBuilder(value),
    );

    if (options?.setDefault)
      mappedValues = mappedValues.map((value) => value.setDefault());

    return options?.returnDiscordBuilder
      ? mappedValues.map((value) => value.discordBuilder)
      : mappedValues;
  }

  addValues(...values: StringSelectMenuValue[]): this {
    this.discordBuilder.addOptions(
      this.normalize(values, { returnDiscordBuilder: true }),
    );
    return this;
  }
  setValues(...values: StringSelectMenuValue[]): this {
    const currentDefaultValues = this.defaultValues;

    this.discordBuilder.setOptions(
      ...currentDefaultValues,
      ...this.normalize(values, { returnDiscordBuilder: true }),
    );

    return this;
  }
  clearValues(): this {
    this.setValues(...[]);
    return this;
  }

  addDefaultValues(...defaultValues: StringSelectMenuValue[]): this {
    this.discordBuilder.addOptions(
      ...this.normalize(defaultValues, {
        setDefault: true,
        returnDiscordBuilder: true,
      }),
    );
    return this;
  }
  setDefaultValues(...defaultValues: StringSelectMenuValue[]): this {
    const currentValues = this.values;

    this.discordBuilder.setOptions(
      ...this.normalize(defaultValues, {
        setDefault: true,
        returnDiscordBuilder: true,
      }),
      ...currentValues
        .filter((value) => !value.default)
        .map((value) => value.discordBuilder),
    );

    return this;
  }
  clearDefaultValues(): this {
    this.setDefaultValues(...[]);
    return this;
  }

  orderValues(
    orderValuesFunction: (
      values: StringSelectMenuOptionBuilder[],
    ) => StringSelectMenuOptionBuilder[],
  ) {
    const orderedValues = orderValuesFunction(this.values);

    this.clearValues()
      .clearDefaultValues()
      .setValues(...orderedValues);

    return this;
  }

  spliceValues(
    index: number,
    deleteCount: number,
    ...values: StringSelectMenuValue[]
  ): this {
    this.discordBuilder.spliceOptions(
      index,
      deleteCount,
      ...this.normalize(values, { returnDiscordBuilder: true }),
    );
    return this;
  }

  /**
   * @deprecated Use {@link StringSelectMenuBuilder.values} instead.
   */
  get options() {
    return this.discordBuilder.options;
  }

  /**
   * @deprecated Use {@link StringSelectMenuBuilder.addDefaultValues} instead.
   */
  addOptions(...options: Parameters<B['addOptions']>) {
    this.discordBuilder.addOptions(...options);
    return this;
  }
  /**
   * @deprecated Use {@link StringSelectMenuBuilder.setDefaultValues} instead.
   */
  setOptions(...options: Parameters<B['setOptions']>) {
    this.discordBuilder.setOptions(...options);
    return this;
  }
  /**
   * @deprecated Use {@link StringSelectMenuBuilder.spliceValues} instead.
   */
  spliceOptions<
    P extends Parameters<B['spliceOptions']> = Parameters<B['spliceOptions']>,
  >(index: P[0], deleteCount: P[1], ...options: P[2][]) {
    this.discordBuilder.spliceOptions(index, deleteCount, ...options.flat(1));
    return this;
  }
}

export interface StringSelectMenuValueOptions {
  text: string;
  description: string;
  emoji: ComponentEmojiResolvable;
}

export class StringSelectMenuOptionBuilder<
  B extends DiscordStringSelectMenuOptionBuilder =
    DiscordStringSelectMenuOptionBuilder,
> implements DiscordStringSelectMenuOptionBuilder {
  public discordBuilder: DiscordStringSelectMenuOptionBuilder;

  get data() {
    return this.discordBuilder.data;
  }

  get content(): Partial<StringSelectMenuValueOptions> {
    return {
      text: this.data.label ?? null,
      description: this.data.description ?? null,
      emoji: this.data.emoji ?? null,
    };
  }
  set content(value) {
    this.setContent(value);
  }

  get value(): string | null {
    return this.data.value ?? null;
  }
  set value(value: string) {
    this.setValue(value);
  }

  get default(): boolean {
    return this.data.default ?? false;
  }
  set default(value) {
    this.setDefault(value);
  }

  constructor(
    options?: Optional<{
      content: Optional<StringSelectMenuValueOptions>;
      value: string;
      default: boolean;
    }>,
  ) {
    this.discordBuilder = new DiscordStringSelectMenuOptionBuilder();

    if (options?.content) this.setContent(options.content);
    if (options?.value) this.setValue(options.value);
    if (options?.default) this.setDefault(options.default);
  }

  setContent(content: Partial<StringSelectMenuValueOptions>) {
    if (content.text) this.discordBuilder.setLabel(content.text);
    if (content.description)
      this.discordBuilder.setDescription(content.description);
    if (content.emoji) this.discordBuilder.setEmoji(content.emoji);

    return this;
  }

  setValue(value: string) {
    this.discordBuilder.setValue(value);
    return this;
  }

  setDefault(isDefault: boolean = true) {
    this.discordBuilder.setDefault(isDefault);
    return this;
  }

  toJSON() {
    return this.discordBuilder.toJSON();
  }

  /**
   * @deprecated Use {@link StringSelectMenuOptionBuilder.setContent} instead.
   */
  setDescription(description: Parameters<B['setDescription']>[0]) {
    this.discordBuilder.setDescription(description);
    return this;
  }
  /**
   * @deprecated Use {@link StringSelectMenuOptionBuilder.setContent} instead.
   */
  setLabel(label: Parameters<B['setLabel']>[0]) {
    this.discordBuilder.setLabel(label);
    return this;
  }
  /**
   * @deprecated Use {@link StringSelectMenuOptionBuilder.setContent} instead.
   */
  setEmoji(emoji: Parameters<B['setEmoji']>[0]) {
    this.discordBuilder.setEmoji(emoji);
    return this;
  }
}
