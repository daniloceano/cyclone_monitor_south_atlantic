// Lets node run the site's sources as they are: "@/x" is src/x, and TypeScript turns each file
// into JavaScript, leaving out imports that are only types.
import { registerHooks } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const SRC = new URL("../src/", import.meta.url).href;
registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith("@/")) return next(name, context);
    const base = SRC + name.slice(2);
    const found = [".ts", ".tsx", "/index.ts"].map((e) => base + e).find((u) => existsSync(fileURLToPath(u)));
    return found ? { url: found, shortCircuit: true } : next(name, context);
  },
  load(url, context, next) {
    if (!url.startsWith(SRC) || !/\.tsx?$/.test(url)) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      fileName: fileURLToPath(url),
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});
