declare namespace NodeJS {
  export interface ProcessEnv {
    CLIENT_TOKEN: string;
    CLIENT_ANTI_CRASH_WEBHOOK_URL: string;

    MANAGER_TOKEN: string;
    MANAGER_ANTI_CRASH_WEBHOOK_URL: string;

    DATABASE_URL: string;
  }
}
