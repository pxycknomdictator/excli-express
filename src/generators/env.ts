import { join } from "node:path";
import { envConfig } from "../config";
import { generateFile } from "../utils";
import type {
    EnvFileReturnType,
    GenerateFileArgs,
    ProjectConfig,
} from "../types";

function formatEnvWithComments(
    auth: ProjectConfig["auth"],
    mode: ProjectConfig["mode"],
): EnvFileReturnType {
    const envLines: string[] = [];
    const prodEnvLines: string[] = [];

    envLines.push("# Application Configuration");
    envLines.push(`NODE_ENV="${envConfig.NODE_ENV}"`);
    envLines.push(`PORT="${envConfig.PORT}"`);
    envLines.push(`CLIENT_ORIGIN="${envConfig.CLIENT_ORIGIN}"\n`);
    if (mode === "production") {
        envLines.push("# Argon2");
        envLines.push(`ARGON2_SECRET="${envConfig.ARGON2_SECRET}"\n`);
    }

    prodEnvLines.push("# Application Configuration");
    prodEnvLines.push(
        `NODE_ENV="${envConfig.NODE_ENV.replace("development", "production")}"`,
    );
    prodEnvLines.push(`PORT="${envConfig.PORT}"`);
    prodEnvLines.push(`CLIENT_ORIGIN="${envConfig.CLIENT_ORIGIN}"\n`);
    if (mode === "production") {
        prodEnvLines.push("# Argon2");
        prodEnvLines.push(`ARGON2_SECRET="${envConfig.ARGON2_SECRET}"\n`);
    }

    if (auth === "better-auth") {
        envLines.push("# Better Auth");
        envLines.push(`BETTER_AUTH_URL="${envConfig.BETTER_AUTH_URL}"`);
        envLines.push(`BETTER_AUTH_SECRET="${envConfig.BETTER_AUTH_SECRET}"\n`);

        prodEnvLines.push("# Better Auth");
        prodEnvLines.push(`BETTER_AUTH_URL="${envConfig.BETTER_AUTH_URL}"`);
        prodEnvLines.push(
            `BETTER_AUTH_SECRET="${envConfig.BETTER_AUTH_SECRET}"\n`,
        );
    }

    if (auth === "clerk") {
        envLines.push("# Clerk");
        envLines.push(
            `CLERK_PUBLISHABLE_KEY="${envConfig.CLERK_PUBLISHABLE_KEY}"`,
        );
        envLines.push(`CLERK_SECRET_KEY="${envConfig.CLERK_SECRET_KEY}"\n`);

        prodEnvLines.push("# Clerk");
        prodEnvLines.push(
            `CLERK_PUBLISHABLE_KEY="${envConfig.CLERK_PUBLISHABLE_KEY}"`,
        );
        prodEnvLines.push(`CLERK_SECRET_KEY="${envConfig.CLERK_SECRET_KEY}"\n`);
    }

    return {
        envContent: envLines.join("\n"),
        prodEnvContent: prodEnvLines.join("\n"),
    };
}

export async function setupEnv(config: ProjectConfig) {
    const { targetDir, auth, mode } = config;

    const { envContent, prodEnvContent } = formatEnvWithComments(auth, mode);
    try {
        const envLocation = join(targetDir, ".env");
        const prodEnvLocation = join(targetDir, ".env.production");

        const envs: GenerateFileArgs[] = [
            { fileLocation: envLocation, fileContent: envContent },
        ];

        if (mode === "production") {
            envs.push({
                fileLocation: prodEnvLocation,
                fileContent: prodEnvContent,
            });
        }

        await Promise.all(envs.map((env) => generateFile({ ...env })));
    } catch (error) {
        throw new Error(`failed to setup env: ${error}`);
    }
}
