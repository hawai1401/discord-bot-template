declare namespace NodeJS {
  export interface ProcessEnv {
    CLIENT_TOKEN: string;
    MANAGER_TOKEN: string;
    DATABASE_URL: string;
  }
}
