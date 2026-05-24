import type { OptionalValue } from './types';

export const rgb = (text: string, r: number, g: number, b: number) =>
  `\x1b[38;2;${r};${g};${b}m${text}\x1b[0m`;

export const bgRgb = (text: string, r: number, g: number, b: number) =>
  `\x1b[48;2;${r};${g};${b}m${text}\x1b[0m`;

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
    leftCrochet,
    rgb(source.toUpperCase(), 255, 173, 84),
    rightCrochet,
    leftCrochet,
    rgb('WARNING', 255, 153, 43),
    rightCrochet,
    warning,
  );

export const log = (source: string, log: unknown) =>
  console.log(
    ...date(),
    leftCrochet,
    rgb(source.toUpperCase(), 252, 250, 169),
    rightCrochet,
    leftCrochet,
    rgb('LOG', 255, 244, 87),
    rightCrochet,
    log,
  );

export const deployLog = ({
  title,
  name,
  success,
}: {
  title: string;
  name: string;
  success: boolean;
}) =>
  console.log(
    ...date(),
    leftCrochet,
    success
      ? rgb(title.toUpperCase(), 156, 255, 156)
      : rgb(title.toUpperCase(), 255, 105, 105),
    rightCrochet,
    leftCrochet,
    success ? rgb('SUCCESS', 71, 255, 71) : rgb('FAILED', 255, 48, 48),
    rightCrochet,
    leftCrochet,
    name,
    rightCrochet,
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
  if (guild)
    console.log(
      ...date(),
      leftCrochet,
      rgb(type.toUpperCase(), 99, 188, 255),
      rightCrochet,
      leftCrochet,
      rgb(name, 54, 168, 255),
      rightCrochet,
      leftCrochet,
      `${guild.id} | ${guild.name}`,
      rightCrochet,
      leftCrochet,
      `${user.id} | ${user.username}`,
      rightCrochet,
    );
  else
    console.log(
      ...date(),
      leftCrochet,
      rgb(type.toUpperCase(), 99, 188, 255),
      rightCrochet,
      leftCrochet,
      rgb(name, 54, 168, 255),
      rightCrochet,
      leftCrochet,
      `${user.id} | ${user.username}`,
      rightCrochet,
    );
};
