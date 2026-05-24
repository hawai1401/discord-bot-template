import type { BotPrefixCommandOption } from '@/types';

export class MissingArgumentsError extends Error {
  constructor(
    readonly missingArguments: (BotPrefixCommandOption & {
      position: number;
    })[],
  ) {
    super('One or more arguments are missing');
  }
}

export class InvalidArgumentsError extends Error {
  constructor(
    readonly invalidArguments: (BotPrefixCommandOption & {
      position: number;
    })[],
  ) {
    super('One or more arguments are invalid');
  }
}

export class SkipFolderError extends Error {}
export class FinishError extends Error {}
