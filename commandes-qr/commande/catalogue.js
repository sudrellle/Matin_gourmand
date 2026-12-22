// Carte et packs de Matin Gourmand. Changer un prix ici ne suffit pas :
// voir "Changer un prix" dans le README.
// [code, famille, nom, prix en FCFA]
const CAT = [
  ["cn", "crepes", "10 crêpes nature", 2500],
  ["cc", "crepes", "10 crêpes au chocolat", 3500],
  ["yn", "yaourt", "Yaourt nature, le pot", 500],
  ["yc", "yaourt", "Yaourt au couscous", 500],
  ["yb", "yaourt", "Yaourt à la banane", 1000],
  ["ym", "yaourt", "Yaourt à la mangue", 1000],
  ["yp", "yaourt", "Yaourt à la pomme", 1000],
  ["yf", "yaourt", "Yaourt aux fruits", 1500],
  ["y1", "yaourt", "Yaourt nature, 1 L", 3500],
  ["y15", "yaourt", "Yaourt nature, 1,5 L", 5000],
  ["b05", "bissap", "Bissap, 0,5 L", 500],
  ["b1", "bissap", "Bissap, 1 L", 1000],
  ["b15", "bissap", "Bissap, 1,5 L", 1500],
  ["g05", "gingembre", "Gingembre, 0,5 L", 500],
  ["g1", "gingembre", "Gingembre, 1 L", 1000],
  ["g15", "gingembre", "Gingembre, 1,5 L", 1500]
];
// [code, nom, phrase, prix en FCFA, contenu]
const PACKS = [
  ["P1", "Pack Pause", "Pour une petite faim", 1400, {"ym": 1, "b05": 1}],
  ["P2", "Pack Bureau", "À partager entre collègues", 4300, {"cn": 1, "b1": 1, "g1": 1}],
  ["P3", "Pack Gourmand", "Pour se faire plaisir à deux ou trois", 5700, {"cc": 1, "yf": 1, "b1": 1}],
  ["P4", "Pack Réunion", "20 crêpes et 3 litres à boire", 8500, {"cn": 1, "cc": 1, "b15": 1, "g15": 1}],
  ["P5", "Pack Famille", "Le petit-déjeuner de la maison", 7100, {"y1": 1, "cn": 1, "b15": 1}],
  ["P6", "Pack Semaine", "Une boisson par jour de travail", 2400, {"b05": 3, "g05": 2}]
];
