# DÉPÔT CHELA — Application Android Flutter

Application mobile de gestion d'un dépôt de bois. Le dossier Flutter se trouve dans `chela_flutter/`.

## Pré-requis
- Flutter SDK installé
- Android SDK et Android build tools
- Git

## Configurer Supabase
L'application utilise Supabase Auth pour la connexion et lit le profil dans la table `profiles`.

Les champs attendus dans `profiles` sont :
- `id` : identifiant UUID correspondant à l'utilisateur Supabase Auth
- `nom_complet`
- `role`
- `actif` : booléen

Vérifiez que les comptes sont créés dans Supabase Auth et que chaque compte possède une ligne de profil avec le même `id`. Les règles RLS doivent autoriser l'utilisateur connecté à lire son propre profil.

Dans le dossier `chela_flutter`, lancez le projet en remplaçant les valeurs par l'URL du projet Supabase et sa clé publique (publishable/anon) :

```bash
flutter pub get
flutter run --dart-define=SUPABASE_URL=https://VOTRE-PROJET.supabase.co --dart-define=SUPABASE_ANON_KEY=VOTRE_CLE_PUBLIQUE
```

Ne jamais utiliser ni intégrer la clé Supabase `service_role` ou une clé secrète dans l'application mobile.

## Générer l'APK Android
```bash
flutter build apk --release --dart-define=SUPABASE_URL=https://VOTRE-PROJET.supabase.co --dart-define=SUPABASE_ANON_KEY=VOTRE_CLE_PUBLIQUE
```

L'APK sera disponible dans :
`build/app/outputs/flutter-apk/app-release.apk`

## État actuel
- Interface de connexion créée
- Authentification réelle Supabase par e-mail et mot de passe
- Vérification du profil et du statut actif
- Tableau de bord avec les rubriques principales
- Les écrans métiers (stock, ventes, caisse, etc.) restent à développer et connecter à la base

## Modules prévus
- Produits et inventaire du bois
- Approvisionnements
- Ventes, reçus et paiements
- Clients, crédits et dettes
- Dépenses et caisse
- Statistiques et rapports
- Gestion des comptes utilisateurs
