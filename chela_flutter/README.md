# DÉPÔT CHELA — Application Android Flutter

Application mobile de gestion d'un dépôt de bois.

## Pré-requis
- Flutter SDK installé
- Android SDK et Android build tools
- Git

## Démarrer le projet
Dans un terminal, depuis ce dossier :

```bash
flutter pub get
flutter run
```

## Générer l'APK Android
```bash
flutter build apk --release
```

L'APK sera disponible dans :
`build/app/outputs/flutter-apk/app-release.apk`

## Modules prévus
- Connexion administrateur et vendeur
- Produits et inventaire du bois
- Approvisionnements
- Ventes, reçus et paiements
- Clients, crédits et dettes
- Dépenses et caisse
- Statistiques et rapports
- Gestion des comptes utilisateurs

## Backend
Le projet utilisera Supabase. Les URL et clés seront configurées de manière sécurisée dans l'application au moment de l'intégration. Ne jamais ajouter une clé Supabase `service_role` dans l'application mobile.
