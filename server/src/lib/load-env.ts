import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ENV_FILE = fileURLToPath(new URL("../../.env", import.meta.url));

export function loadEnvFile(path: string = ENV_FILE): void {
  if (existsSync(path)) process.loadEnvFile(path);
}
