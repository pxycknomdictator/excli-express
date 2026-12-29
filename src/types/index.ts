export type Cache = "redis";
export type Language = "ts" | "js";
export type Mode = "development" | "production";
export type Auth = "better-auth" | "clerk";
export type DevTools = "docker" | "git" | "logger" | "prettier";
export type Logger = "winston" | "pino";
export type PackageManager = "npm" | "yarn" | "pnpm" | "bun";
export type Database = "mysql" | "mariadb" | "sqlite" | "postgres" | "mongodb";

export type DATABASE_TYPE = "sql" | "no_sql";
export type SQL_DATABASE = "mysql" | "mariadb" | "postgres" | "sqlite";
export type SQL_ORMS = "drizzle" | "typeorm" | "sequelize";
export type DATABASE_LIBRARY_CATEGORY = "orm" | "query_builder";
export type SQL_QUERY_BUILDERS = "kysely";
export type SQL_LIBRARIES = SQL_ORMS | SQL_QUERY_BUILDERS;
export type NO_SQL_DATABASE = "mongodb";
export type NO_SQL_ORMS = "typeorm" | "mongoose" | "native_driver";

export type WEB_SERVER = "nginx" | "caddy" | "traefik";
export type WEB_SERVER_MODE = "reverse_proxy" | "load_balancing";

export type INTERACTIVE_PROMPTS = {
    label: string;
    emoji: string;
    value: string;
    hint?: string;
    disabled?: boolean;
};

export type ProjectConfig = {
    directory: string;
    language: Language;
    mode: Mode;
    devTools: DevTools[];
    templatePath: string;
    sourceDir: string;
    publicDir: string;
    databaseType?: DATABASE_TYPE;
    logger?: Logger;
    database?: Database;
    databaseOrm?: SQL_LIBRARIES | NO_SQL_ORMS;
    auth?: Auth;
    webServer?: WEB_SERVER;
    webServerMode?: WEB_SERVER_MODE;
    pkgManager: PackageManager;
    targetDir: string;
    dirName: string;
    cache?: Cache;
};

export type ScriptConfig = {
    [key: string]: string;
};

export type ConfigFile = {
    filename: string;
    content: string;
};

export type EnvConfig = {
    database: Record<string, string>;
    admin: Record<string, string>;
};

export type GenerateFileArgs = {
    fileLocation: string;
    fileContent: string;
};

export type EnvFileReturnType = {
    envContent: string;
    prodEnvContent: string;
};

export type DockerParams = Pick<
    ProjectConfig,
    "database" | "language" | "pkgManager" | "cache" | "targetDir"
>;

export type ProxyParams = Pick<
    ProjectConfig,
    "webServer" | "webServerMode" | "targetDir"
>;

export type OrmParams = Pick<
    ProjectConfig,
    "language" | "database" | "databaseOrm" | "pkgManager" | "targetDir"
>;

export type RedisParams = Pick<ProjectConfig, "language" | "targetDir">;
export type LoggerParams = Pick<
    ProjectConfig,
    "language" | "targetDir" | "logger"
>;
export type CollectPackagesParams = Pick<
    ProjectConfig,
    "devTools" | "language" | "mode" | "cache" | "auth" | "logger"
>;

export type BetterAuthDrizzleParams = Pick<
    ProjectConfig,
    "language" | "directory" | "database"
>;

export type BetterAuthMongodbParams = Pick<
    ProjectConfig,
    "language" | "directory"
>;

export type BetterAuthParams = Pick<
    ProjectConfig,
    "language" | "database" | "directory" | "targetDir" | "databaseOrm"
>;

export type ClerkAuthParams = Pick<ProjectConfig, "language" | "targetDir">;
