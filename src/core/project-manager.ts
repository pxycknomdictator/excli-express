import { existsSync } from "node:fs";
import { log, spinner } from "@clack/prompts";
import { setupPasswordHasher } from "../auth/password-hasher";
import {
    createDirectoryStructure,
    setupDevTools,
    setupProjectDirectories,
} from "../devtools";
import { fireShell, makeDirectory } from "../utils";
import { setupEnv } from "../generators";
import { installPackages } from "./installer";
import type { ProjectConfig } from "../types";

async function setupProductionProject(config: ProjectConfig) {
    try {
        await Promise.all([
            setupProjectDirectories(config),
            setupDevTools(config),
            setupPasswordHasher(config),
        ]);
    } catch (error) {
        throw new Error(`failed to setup production project: ${error}`);
    }
}

async function setupDevelopmentProject(config: ProjectConfig) {
    try {
        await installPackages(config);
    } catch (error) {
        throw new Error(`failed to setup development project: ${error}`);
    }
}

export async function createProject(config: ProjectConfig) {
    const {
        targetDir,
        mode,
        dirName,
        language,
        databaseOrm,
        auth,
        databaseType,
    } = config;

    const s = spinner();
    s.start("Creating project...");

    try {
        if (!existsSync(targetDir)) await makeDirectory(targetDir);

        await Promise.all([createDirectoryStructure(config), setupEnv(config)]);

        if (mode === "production") {
            await setupProductionProject(config);
        } else {
            await setupDevelopmentProject(config);
        }

        if (
            auth === "better-auth" &&
            databaseType === "sql" &&
            databaseOrm === "drizzle"
        ) {
            await fireShell(
                `npx auth@latest generate --config src/lib/auth.${language} --output src/db/schemas.${language} --yes`,
                targetDir,
            );
        }

        if (config.devTools.includes("prettier")) {
            await fireShell(`${config.pkgManager} run format`, targetDir);
        }

        s.stop(`Successfully created project \x1b[32m${dirName}\x1b[0m`);
        log.success(`Scaffolding project in ${targetDir}...`);
    } catch (error) {
        s.stop("Failed to create project");
        throw error;
    }
}
