import { error } from '@/logger';
import fs from 'fs';

export const baseHandler = async <T extends { data: { name: string } }>({
  name,
  basePath,
  setFile,
  skipFolder,
}: {
  name: string;
  basePath: string;
  setFile: (file: T, folder: string) => unknown;
  skipFolder?: (folder: string) => boolean;
}) => {
  let loaded = 0;
  let failed = 0;

  const folders = fs.readdirSync(basePath, { encoding: 'utf-8' });

  for (const folder of folders) {
    const files = fs.readdirSync(`${basePath}/${folder}`, {
      encoding: 'utf-8',
    });
    if (skipFolder && skipFolder(folder)) continue;

    for (const file of files) {
      try {
        const { default: actualAutocomplete } = (await import(
          `.${basePath}/${folder}/${file}`
        )) as { default: T };

        setFile(actualAutocomplete, folder);
        loaded++;
      } catch (e) {
        failed++;
        error(`${name} deploy`, e);
      }
    }
  }

  return { name, loaded, failed };
};
