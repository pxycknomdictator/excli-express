import { join } from "node:path";
import { generateFile } from "../utils";

const prettierIgnore = `# node_modules
node_modules

# editor
.vscode

# compiled output
dist
output
build

# environment files
.env*
.env.example
.env.production

# lockfiles
package-lock.json
yarn.lock
pnpm-lock.yaml
bun.lock
`;

const prettierConfig = `{
    "semi": true,
    "singleQuote": false,
    "tabWidth": 4,
    "trailingComma": "none",
}
`;

export async function setupPrettier(targetDir: string): Promise<void> {
    try {
        await Promise.all([
            generateFile({
                fileLocation: join(targetDir, ".prettierignore"),
                fileContent: prettierIgnore,
            }),
            generateFile({
                fileLocation: join(targetDir, ".prettierrc"),
                fileContent: prettierConfig,
            }),
        ]);
    } catch (error) {
        throw new Error(`failed to setup Prettier: ${error}`);
    }
}
