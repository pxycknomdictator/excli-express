import { join } from "node:path";
import type { ProjectConfig, SQL_DATABASE } from "../types";
import { appendLanguageExtension, generateFile, makeDirectory } from "../utils";

const betterAuthDrizzleProvider = {
    mysql: "mysql",
    mariadb: "mysql",
    postgres: "pg",
    sqlite: "sqlite",
};

function drizzleBetterAuth(config: ProjectConfig) {
    const sqlDatabase = config.database as SQL_DATABASE;
    const provider = betterAuthDrizzleProvider[sqlDatabase];

    return `import { db } from "../db/index.js";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

export const auth = betterAuth({
    appName: "${config.directory ?? "better-express"}",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: [process.env.CLIENT_ORIGIN ${config.language === "ts" ? "as string" : ""}],
    emailAndPassword: { enabled: true },
    database: drizzleAdapter(db, { provider: "${provider}", usePlural: true }),
});
`;
}

function mongodbBetterAuth(config: ProjectConfig) {
    return `import { betterAuth } from "better-auth";
import { database } from "../db/index.js";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

const db = await database();

export const auth = betterAuth({
    appName: "${config.directory ?? "better-express"}",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: [process.env.CLIENT_ORIGIN ${config.language === "ts" ? "as string" : ""}],
    emailAndPassword: { enabled: true },
    database: mongodbAdapter(db, { usePlural: true }),
});
`;
}

export async function setupBetterAuth(config: ProjectConfig) {
    const authName = join(config.targetDir, "src", "lib", "auth");
    const [authFile] = appendLanguageExtension(config.language, authName);

    if (config.databaseOrm === "drizzle") {
        const auth = drizzleBetterAuth(config);
        await generateFile({ fileLocation: authFile!, fileContent: auth });
    }

    if (config.databaseOrm === "native_driver") {
        const auth = mongodbBetterAuth(config);
        await generateFile({ fileLocation: authFile!, fileContent: auth });
    }

    if (config.language === "ts" && config.auth === "better-auth") {
        const typesDir = join(config.targetDir, "src", "types");
        await makeDirectory(typesDir);
        await generateFile({
            fileLocation: join(typesDir, "express.d.ts"),
            fileContent: expressTypes(config.auth),
        });
    }
}

function expressTypes(auth: ProjectConfig["auth"]) {
    const authImport =
        auth === "better-auth" ? `import type { auth } from "@/lib/auth";` : "";
    const userType =
        auth === "better-auth"
            ? "typeof auth.$Infer.Session.user"
            : "{ id: string }";

    return `${authImport}

declare global {
    namespace Express {
        interface Request {
            user: ${userType};
        }
    }
}

export {};
`;
}
