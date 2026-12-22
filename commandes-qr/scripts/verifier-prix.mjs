// Verifie que les prix sont les memes partout : page client, fonction Supabase et espace.
import { existsSync, readFileSync } from "node:fs";
const lire = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");

const { CAT, PACKS } = new Function(lire("commande/catalogue.js") + ";return { CAT, PACKS }")();
const carte = Object.fromEntries([...CAT.map((c) => [c[0], c[3]]), ...PACKS.map((p) => [p[0], p[3]])]);
const fonction = new Function("return " + lire("supabase/functions/commande/index.ts").match(/PRIX[^=]*= (\{.*?\});/s)[1])();
const sources = [["supabase/functions/commande", fonction]];
// L'espace prive n'est pas dans la version publique du depot.
if (existsSync(new URL("../espace/index.html", import.meta.url))) {
  const e = lire("espace/index.html"), bloc = (n) => JSON.parse(e.match(new RegExp(`\\b${n}=(\\[\\{.*?\\}\\])[,;]`, "s"))[1]);
  sources.push(["espace", Object.fromEntries([...bloc("CAT").map((a) => [a.s, a.p]), ...bloc("PK").map((p) => [p.id, p.p])])]);
}

let erreurs = 0;
for (const [nom, prix] of sources)
  for (const k of new Set([...Object.keys(carte), ...Object.keys(prix)]))
    if (carte[k] !== prix[k]) { erreurs++; console.error(`${k} : ${carte[k]} dans la page client, ${prix[k]} dans ${nom}`); }
for (const [, nom, , prix, contenu] of PACKS) {
  const separe = Object.entries(contenu).reduce((t, [i, n]) => t + carte[i] * n, 0);
  if (prix > separe) { erreurs++; console.error(`${nom} coute plus cher (${prix}) que ses articles separes (${separe})`); }
}
if (erreurs) process.exit(1);
console.log(`${Object.keys(carte).length} prix identiques partout.`);
