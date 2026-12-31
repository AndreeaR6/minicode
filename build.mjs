// Asambleaza pagina o singura data, la publicare, in public/index.html.
// Asa Cloudflare o serveste ca fisier, fara sa consume timp de procesor la fiecare deschidere.
import { copyFileSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const tmp = join(mkdtempSync(join(tmpdir(), "mini-")), "worker.mjs");
copyFileSync("worker.js", tmp);
const worker = (await import(pathToFileURL(tmp))).default;
const res = await worker.fetch(new Request("https://build.local/"), {});
const html = await res.text();
for (const semn of ["const IV_BANK", "labStrip", "labTools", "</html>"]) {
  if (!html.includes(semn)) throw new Error("Pagina nu s-a asamblat complet: lipseste " + semn);
}
writeFileSync("public/index.html", html);
console.log("public/index.html:", html.length, "caractere");
