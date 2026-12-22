import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Page publique de Matin Gourmand : enregistre la commande, puis ouvre WhatsApp.
// Pas de jeton : les clients n'ont pas de compte. La fonction valide tout et ne redirige que vers WhatsApp.
const TEL = "242069875205";
const PRIX: Record<string, number> = { cn: 2500, cc: 3500, yn: 500, yc: 500, yb: 1000, ym: 1000, yp: 1000, yf: 1500, y1: 3500, y15: 5000, b05: 500, b1: 1000, b15: 1500, g05: 500, g1: 1000, g15: 1500, P1: 1400, P2: 4300, P3: 5700, P4: 8500, P5: 7100, P6: 2400 };
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const propre = (s: string | null, n: number) => (s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
// Brazzaville = UTC+1 toute l'annee
const jourLocal = (plus = 0) => new Date(Date.now() + 3600e3 + plus * 864e5).toISOString().slice(0, 10);
const limite = (jour: string) => new Date(jour + "T17:00:00Z").getTime() - 864e5; // 18 h la veille a Brazzaville
const wa = (t: string) => new Response(null, { status: 302, headers: { Location: `https://wa.me/${TEL}?text=${encodeURIComponent(t)}`, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });

async function commander(q: URLSearchParams, ref: string, cle: string) {
  const lignes: { i: string; q: number }[] = [];
  for (const t of (q.get("l") ?? "").split("-").slice(0, 25)) {
    const m = t.match(/^([A-Za-z0-9]{2,3})x(\d{1,2})$/);
    if (!m || !Object.hasOwn(PRIX, m[1]) || +m[2] < 1 || +m[2] > 50) return false;
    lignes.push({ i: m[1], q: +m[2] });
  }
  const nom = propre(q.get("n"), 60), lieu = propre(q.get("o"), 60), jour = q.get("d") ?? "";
  if (!nom || !lieu || !lignes.length || !/^\d{4}-\d{2}-\d{2}$/.test(jour) || jour < jourLocal(1) || jour > jourLocal(8)) return false;
  const ligne = { nom, lieu, jour, paiement: q.get("p") === "av" ? "d'avance" : "à la livraison", mot: propre(q.get("m"), 140) || null, lignes, total: lignes.reduce((s, x) => s + PRIX[x.i] * x.q, 0) };
  // Le client a corrige son message avant de l'envoyer : meme reference, meme cle
  const { data: deja } = await db.from("commandes").select("cle,annule_le,nom,lieu,jour,paiement,mot,lignes").eq("ref", ref).maybeSingle();
  if (deja) {
    if (deja.cle !== cle || deja.annule_le) return false;
    const empreinte = (x: any) => JSON.stringify([x.nom, x.lieu, x.jour, x.paiement, x.mot, x.lignes.map((l: any) => l.i + "x" + l.q)]);
    if (empreinte(deja) === empreinte(ligne)) return true; // meme lien ouvert deux fois
    const { error } = await db.from("commandes").update({ ...ligne, recu_le: new Date().toISOString() }).eq("ref", ref).eq("cle", cle);
    return !error;
  }
  const { count } = await db.from("commandes").select("ref", { count: "exact", head: true }).gte("recu_le", new Date(Date.now() - 3600e3).toISOString());
  if ((count ?? 0) >= 60) return false; // garde-fou contre les abus
  const { error } = await db.from("commandes").insert({ ref, cle, ...ligne });
  if (error) console.error(error.code, error.message);
  return !error;
}

async function annuler(q: URLSearchParams, ref: string, cle: string) {
  const { data } = await db.from("commandes").select("jour,annule_le").eq("ref", ref).eq("cle", cle).maybeSingle();
  if (!data) return false;
  if (data.annule_le) return true;
  const { error } = await db.from("commandes").update({ annule_le: new Date().toISOString(), raison: propre(q.get("w"), 140) || "non précisée", tardif: Date.now() >= limite(data.jour) }).eq("ref", ref).eq("cle", cle);
  return !error;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "GET") return new Response(null, { status: 405 });
  const q = new URL(req.url).searchParams, ref = q.get("r") ?? "", cle = q.get("k") ?? "";
  const texte = (q.get("t") ?? "").slice(0, 2500), code = (q.get("c") ?? "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 200);
  if (!/^[A-Z2-9]{4,8}$/.test(ref) || !/^[a-f0-9]{24}$/.test(cle)) return wa(texte || "Bonjour Matin Gourmand !");
  let ok = false;
  try { ok = q.get("a") === "annuler" ? await annuler(q, ref, cle) : await commander(q, ref, cle); } catch (e) { console.error(e); }
  // Si l'enregistrement echoue, le message garde le code complet : il peut encore etre colle dans l'espace.
  return wa(texte + "\n\n" + (ok ? "Réf. " + ref : "Code : " + code));
});
