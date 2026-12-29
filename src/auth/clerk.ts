import { join } from "node:path";
import type { ClerkAuthParams, Language } from "../types";
import { appendLanguageExtension, generateFile } from "../utils";

function clerkMiddleware(language: Language) {
    const isTypeScript = language === "ts";

    return `import { getAuth } from "@clerk/express";
${isTypeScript ? 'import type { Request, Response, NextFunction } from "express";' : ""}

export function authMiddleware(
    req${isTypeScript ? ": Request" : ""},
    res${isTypeScript ? ": Response" : ""},
    next${isTypeScript ? ": NextFunction" : ""},
) {
    const { userId } = getAuth(req);

    if (!userId) {
        return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    req.user = {
        id: userId,
    };

    next();
}
`;
}

export async function setupClerk({ language, targetDir }: ClerkAuthParams) {
    const middlewareName = join(targetDir, "src", "middlewares", "auth");
    const [middlewareFile] = appendLanguageExtension(language, middlewareName);

    const middleware = clerkMiddleware(language);
    await generateFile({
        fileLocation: middlewareFile!,
        fileContent: middleware,
    });
}
