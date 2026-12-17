import path from "node:path";
import fs from "node:fs";
import {hosted,validateRuntime} from "./runtime";

export function validateStartup() {
  validateRuntime(process.env);
  if (!hosted(process.env)) return;
  const dir = process.env.RECRUITMENT_UPLOAD_DIR?.trim();
  try {
    if (!dir || !path.isAbsolute(dir)) throw new Error();
    const root = fs.realpathSync(process.cwd());
    const target = fs.realpathSync(dir);
    const relative = path.relative(root, target);
    if (!relative.startsWith(".." + path.sep) && !path.isAbsolute(relative)) throw new Error();
    if (!fs.statSync(target).isDirectory()) throw new Error();
    fs.accessSync(target, fs.constants.R_OK | fs.constants.W_OK | fs.constants.X_OK);
  } catch {
    throw new Error("RECRUITMENT_UPLOAD_DIR must be an accessible private directory outside the deployment.");
  }
}
