# Tests

Ces fichiers ne sont pas publiés (voir `firebase.json`). Ils utilisent l'émulateur Firebase, jamais la vraie base.

1. Dans un dossier hors du dépôt : `npm i firebase-tools@14 firebase @firebase/rules-unit-testing`, puis lancer l'émulateur Firestore (port 8080) et Auth (port 9099) avec `npx firebase emulators:start --project demo-qg`.
2. Règles de sécurité : `node --test regles.test.mjs` (avec ces modules installés à côté du fichier ou dans un dossier parent).
3. Rappels Discord : `node --test tests/rappels.test.mjs`, depuis la racine du dépôt (ni réseau, ni module, ni émulateur).
4. Bilan de participation : `node --test tests/bilan.test.mjs` (sans émulateur ni module).
5. Copie des stats pour les invités du SvS : `node --test tests/invites.test.mjs` (sans émulateur ni module).
6. Calculs des rallyes synchronisés : `node --test tests/rallye.test.mjs` (sans émulateur ni module).
