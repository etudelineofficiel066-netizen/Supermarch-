# 📦 Liste des Dépendances - Application Marketplace

## 🎯 Note Importante

Cette application est en **Node.js/TypeScript**, pas Python.  
Les dépendances sont gérées dans **package.json**, pas requirements.txt.

## 📋 Dépendances Principales

### Backend
- **express** - Serveur web
- **@neondatabase/serverless** - Base de données PostgreSQL Neon
- **drizzle-orm** - ORM pour PostgreSQL
- **passport** - Authentification
- **stripe** - Paiements
- **ws** - WebSockets pour temps réel
- **@google-cloud/storage** - Stockage de fichiers

### Frontend
- **react** + **react-dom** - Interface utilisateur
- **vite** - Build tool ultra-rapide
- **tailwindcss** - Styling
- **@tanstack/react-query** - Gestion d'état serveur
- **wouter** - Routing
- **shadcn/ui** (composants @radix-ui) - UI components
- **@stripe/react-stripe-js** - Intégration Stripe frontend

### Outils de Build
- **typescript** - Typage statique
- **esbuild** - Bundler backend
- **drizzle-kit** - Migrations DB
- **tsx** - Exécution TypeScript

## 📊 Statistiques

- **Total dépendances** : ~80
- **Production** : ~60
- **Développement** : ~20

## 🔧 Installation

```bash
# Installer toutes les dépendances
npm install

# Build production
npm run build

# Lancer en développement
npm run dev

# Lancer en production
npm start
```

## 🌐 Dépendances pour Render

Render installe automatiquement :
1. Toutes les dépendances dans `dependencies`
2. Toutes les devDependencies (nécessaires pour le build)
3. Utilise Node.js version spécifiée dans `.nvmrc` (20.19.3)

## ✅ Vérification

Pour vérifier que toutes les dépendances sont à jour :

```bash
# Vérifier les packages obsolètes
npm outdated

# Mettre à jour
npm update
```

## 🔐 Secrets/Variables d'Environnement

Voir `DEPLOY.md` pour la liste complète des variables d'environnement requises.
