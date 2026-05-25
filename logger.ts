import type { OptionalValue } from './types';

export const rgb = (text: string, r: number, g: number, b: number) =>
  `\x1b[38;2;${r};${g};${b}m${text}\x1b[0m`;

let currentShardId: string | number | null = null;

export const setShardId = (id: string | number) => {
  currentShardId = id;
};

const getShardPrefix = () => {
  if (currentShardId === null) return '';
  return (
    rgb('[', 255, 255, 255) +
    rgb(`SHARD ${currentShardId}`, 150, 150, 150) +
    rgb(']', 255, 255, 255)
  );
};

export const leftCrochet = rgb('[', 255, 255, 255);
export const rightCrochet = rgb(']', 255, 255, 255);

export const date = () => {
  const time = new Date();
  return [
    leftCrochet,
    time.toLocaleDateString('fr-FR', {
      dateStyle: 'short',
    }),
    rightCrochet + leftCrochet,
    time.toLocaleTimeString('fr-FR', {
      timeStyle: 'medium',
    }) +
      ':' +
      time.getMilliseconds().toString().padStart(3, '0'),
    rightCrochet,
  ];
};

export const error = (source: string, error: unknown) =>
  console.error(
    ...date(),
    getShardPrefix(),
    leftCrochet,
    rgb(source.toUpperCase(), 255, 105, 105),
    rightCrochet,
    leftCrochet,
    rgb('ERROR', 255, 48, 48),
    rightCrochet,
    error,
  );

export const warn = (source: string, warning: unknown) =>
  console.warn(
    ...date(),
    getShardPrefix(),
    leftCrochet,
    rgb(source.toUpperCase(), 255, 173, 84),
    rightCrochet,
    leftCrochet,
    rgb('WARNING', 255, 153, 43),
    rightCrochet,
    warning,
  );

export const log = (source: string, content: unknown) =>
  console.log(
    ...date(),
    getShardPrefix(),
    leftCrochet,
    rgb(source.toUpperCase(), 252, 250, 169),
    rightCrochet,
    leftCrochet,
    rgb('LOG', 255, 244, 87),
    rightCrochet,
    content,
  );

export const interactionLog = ({
  type,
  name,
  user,
  guild,
}: {
  type: string;
  name: string;
  guild?: OptionalValue<{ name: string; id: string }>;
  user: { username: string; id: string };
}) => {
  const target = guild ? `${guild.id} | ${guild.name}` : 'DM';
  console.log(
    ...date(),
    getShardPrefix(),
    leftCrochet,
    rgb(type.toUpperCase(), 99, 188, 255),
    rightCrochet,
    leftCrochet,
    rgb(name, 54, 168, 255),
    rightCrochet,
    leftCrochet,
    target,
    rightCrochet,
    leftCrochet,
    `${user.id} | ${user.username}`,
    rightCrochet,
  );
};
