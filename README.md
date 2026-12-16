# DÉPÔT CHELA

Application web de gestion d'un dépôt de bois construite avec React, Vite et Supabase.

## Démarrage local
1. Installer Node.js.
2. Exécuter `npm install`.
3. Créer un fichier `.env` à la racine avec :
   ```
   VITE_SUPABASE_URL=https://bgcgwyepvbdkkxbzpnor.supabase.co
   VITE_SUPABASE_ANON_KEY=votre_cle_publishable_supabase
   ```
4. Exécuter `npm run dev`.

## Déploiement Render (Static Site)
- Build command : `npm install && npm run build`
- Publish directory : `dist`
- Variables d'environnement : `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`

Ne jamais mettre une clé `service_role` ou une clé secrète dans l'application frontend.
