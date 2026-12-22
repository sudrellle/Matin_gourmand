# Matin Gourmand

Le système de commande de Matin Gourmand : crêpes, yaourts, bissap et gingembre livrés à l'étage.

Le client scanne le code QR, compose sa commande et appuie sur **Commander**. La commande est enregistrée, et WhatsApp s'ouvre avec le message déjà écrit.

## Ce que contient le dépôt

| Dossier | Rôle |
|---|---|
| `commande/` | La page que les clients ouvrent avec le code QR |
| `supabase/` | La base des commandes et la fonction qui les enregistre |
| `affiche/` | L'affiche avec le code QR (source et fichiers à imprimer) |
| `scripts/` | La vérification des prix |

## Comment ça circule

1. `commande/` appelle la fonction Supabase `commande`.
2. La fonction contrôle les articles, le jour et le total, enregistre la ligne dans la table `commandes`, puis redirige vers WhatsApp.
3. L'espace privé lit la table et ajoute les nouvelles commandes.

Une commande s'annule jusqu'à 18 h la veille de la livraison. Après, la demande arrive dans l'espace et attend une décision.

## Voir la page client sur son ordinateur

```bash
cd commandes-qr/commande
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Attention : le bouton **Commander** enregistre une vraie commande.

## L'espace privé

Le suivi des commandes, des ventes et des dettes se fait dans une page privée qui n'est pas dans ce dépôt public.

## Changer un prix

Un prix se trouve à trois endroits :

1. `commande/catalogue.js`
2. `supabase/functions/commande/index.ts` (constante `PRIX`)
3. L'espace privé (onglet Tarifs)

Ensuite, vérifier qu'ils sont identiques :

```bash
node commandes-qr/scripts/verifier-prix.mjs
```

GitHub lance aussi cette vérification à chaque envoi. Un prix modifié depuis l'onglet Tarifs de l'espace reste dans l'espace : il faut le reporter ici.

## Mettre à jour Supabase

Avec la [CLI Supabase](https://supabase.com/docs/guides/local-development) :

```bash
cd commandes-qr
supabase login
supabase link --project-ref ffgwjuxviwpjlyntfdao
supabase functions deploy commande
```

La table existe déjà en ligne. Le fichier dans `supabase/migrations/` sert à la recréer dans un nouveau projet.

## Mettre en ligne

Envoyer sur GitHub ne met rien à jour tout seul : ni la page des clients, ni l'espace, ni la fonction Supabase.

## Sécurité

- Ne jamais ajouter ici de mot de passe, de clé Supabase secrète ni de liste de clients. Le fichier `.gitignore` écarte les fichiers `.env`.
- La clé de service n'existe que chez Supabase.
- La table `commandes` est fermée au public : seule la fonction y écrit.
