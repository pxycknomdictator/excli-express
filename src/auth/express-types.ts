import { join } from "node:path";
import type { ProjectConfig } from "../types";
import { generateFile, makeDirectory } from "../utils";

export async function setupExpressTypes(config: ProjectConfig) {
    const typesDir = join(config.targetDir, "src", "types");
    await makeDirectory(typesDir);
    await generateFile({
        fileLocation: join(typesDir, "express.d.ts"),
        fileContent: expressTypes(config.auth),
    });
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
