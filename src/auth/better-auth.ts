import { join } from "node:path";
import type {
    BetterAuthDrizzleParams,
    BetterAuthMongodbParams,
    BetterAuthParams,
    SQL_DATABASE,
} from "../types";
import { appendLanguageExtension, generateFile } from "../utils";

const betterAuthDrizzleProvider = {
    mysql: "mysql",
    mariadb: "mysql",
    postgres: "pg",
    sqlite: "sqlite",
};

function drizzleBetterAuth({
    language,
    directory,
    database,
}: BetterAuthDrizzleParams) {
    const sqlDatabase = database as SQL_DATABASE;
    const provider = betterAuthDrizzleProvider[sqlDatabase];
    const typescriptImport = language === "ts" ? "@/db" : "../db/index.js";

    return `import { db } from "${typescriptImport}";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

export const auth = betterAuth({
    appName: "${directory ?? "better-express"}",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: [process.env.CLIENT_ORIGIN ${language === "ts" ? "as string" : ""}],
    emailAndPassword: { enabled: true },
    database: drizzleAdapter(db, { provider: "${provider}", usePlural: true }),
});
`;
}

function mongodbBetterAuth({ language, directory }: BetterAuthMongodbParams) {
    const typescriptImport = language === "ts" ? "@/db" : "../db/index.js";

    return `import { database } from "${typescriptImport}";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

const db = await database();

export const auth = betterAuth({
    appName: "${directory ?? "better-express"}",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: [process.env.CLIENT_ORIGIN ${language === "ts" ? "as string" : ""}],
    emailAndPassword: { enabled: true },
    database: mongodbAdapter(db, { usePlural: true }),
});
`;
}

export async function setupBetterAuth({
    language,
    directory,
    database,
    targetDir,
    databaseOrm,
}: BetterAuthParams) {
    const authName = join(targetDir, "src", "lib", "auth");
    const [authFile] = appendLanguageExtension(language, authName);

    if (databaseOrm === "drizzle") {
        const auth = drizzleBetterAuth({ language, directory, database });
        await generateFile({ fileLocation: authFile!, fileContent: auth });
    }

    if (databaseOrm === "native_driver") {
        const auth = mongodbBetterAuth({ language, directory });
        await generateFile({ fileLocation: authFile!, fileContent: auth });
    }
}
