import { FinishError, SkipFolderError } from '@/class/safeErrors';
import { deployLog, error, log } from '@/logger';
import fs from 'fs';

export const baseHandler = async <T extends { data: { name: string } }>({
  name,
  basePath,
  setFile,
}: {
  name: string;
  basePath: string;
  setFile: (file: T, folder: string) => unknown;
}) => {
  log(name, 'Déploiement en cours...');

  const folders = fs.readdirSync(basePath, { encoding: 'utf-8' });

  for (const folder of folders) {
    const files = fs.readdirSync(`${basePath}/${folder}`, {
      encoding: 'utf-8',
    });

    try {
      for (const file of files) {
        const { default: actualAutocomplete } = (await import(
          `.${basePath}/${folder}/${file}`
        )) as { default: T };

        try {
          setFile(actualAutocomplete, folder);
          deployLog({
            title: name,
            name: actualAutocomplete.data.name,
            success: true,
          });
        } catch (e) {
          if (e instanceof SkipFolderError) break;
          if (e instanceof FinishError) throw e;

          deployLog({
            title: name,
            name: actualAutocomplete.data.name,
            success: false,
          });
          error(`${name} deploy`, e);
        }
      }
    } catch (e) {
      if (e instanceof FinishError) break;

      error(`${name} deploy`, e);
    }
  }

  log(name, 'Succès !');
};
