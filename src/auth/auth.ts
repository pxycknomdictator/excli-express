import type { Auth, ProjectConfig } from "../types";
import { setupClerk } from "./clerk";
import { setupBetterAuth } from "./better-auth";
import { setupExpressTypes } from "./express-types";

const authList = {
    "better-auth": setupBetterAuth,
    clerk: setupClerk,
};

export async function setupAuth(config: ProjectConfig) {
    try {
        const auth = authList[config.auth as Auth];
        await auth(config);
        if (config.language === "ts") await setupExpressTypes(config);
    } catch (error) {
        throw new Error(`failed to setup Auth: ${error}`);
    }
}
