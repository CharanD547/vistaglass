import { copyFile, mkdir, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const source = join(root, "Production", "Assets");
const target = join(root, "apps", "web", "public", "estate");

await mkdir(target, { recursive: true });

const files = await readdir(source);
const wanted = files.filter(
  (file) => /\.(avif|webp)$/i.test(file) || file === "manifest.json",
);

for (const file of wanted) {
  await copyFile(join(source, file), join(target, file));
}

console.log(`Synced ${wanted.length} estate assets to ${target}`);
