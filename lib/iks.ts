import fs from "node:fs";
import path from "node:path";
import type { Iks } from "@/components/IksReading";

// The IKS reading and audit of an article, from content/iks/<id>.json, if it has one.
const dir = path.join(process.cwd(), "content", "iks");

export function iksFor(id: string): Iks | undefined {
  const file = path.join(dir, `${id}.json`);
  if (!/^[0-9A-Z]+$/.test(id) || !fs.existsSync(file)) return undefined;
  return JSON.parse(fs.readFileSync(file, "utf8")) as Iks;
}
