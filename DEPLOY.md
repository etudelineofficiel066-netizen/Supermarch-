# 🚀 DÉPLOIEMENT RENDER - Guide Rapide

## ⚡ Configuration Rapide

### 📦 Commandes de Build et Start

```bash
# Build Command (dans Render)
npm install && npm run build && npm run db:push

# Start Command (dans Render)  
npm start
```

### 🔐 Variables d'Environnement Requises

Ajoutez ces variables dans Render Dashboard :

#### Essentielles
```
NODE_ENV=production
DATABASE_URL=<votre_postgresql_url>
PORT=5000
SESSION_SECRET=<générez_une_clé_secrète>
```

#### Optionnelles (si utilisées)
```
VITE_STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
GCS_BUCKET_NAME=<bucket_name>
GCS_PROJECT_ID=<project_id>
```

## 📋 Étapes de Déploiement

### Option 1 : Avec render.yaml (Automatique) ✨
1. Connectez votre repo à Render
2. Créez un "Blueprint" 
3. Render détecte `render.yaml` et configure tout automatiquement

### Option 2 : Manuel
1. Nouveau Web Service sur Render
2. Runtime : **Node**
3. Build Command : `npm install && npm run build && npm run db:push`
4. Start Command : `npm start`
5. Ajoutez les variables d'environnement

## 🗄️ Base de Données PostgreSQL

1. Créez une DB PostgreSQL sur Render (plan gratuit disponible)
2. Copiez l'URL de connexion interne
3. Ajoutez-la comme `DATABASE_URL` dans votre service

## ✅ Vérification

Après déploiement :
- Health check : `https://votre-app.onrender.com/api/health`
- Login admin : admin@supermarche.com / admin123
- ⚠️ Changez ces identifiants en production !

## 🐛 Dépannage

- **Build échoue** : Vérifiez les logs de build
- **DB inaccessible** : Vérifiez DATABASE_URL
- **App ne démarre pas** : Vérifiez PORT=5000 et NODE_ENV=production

## 📚 Documentation Complète

Voir `RENDER_DEPLOYMENT.md` pour le guide détaillé.
