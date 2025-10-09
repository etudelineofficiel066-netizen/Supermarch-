# 🚀 Guide de Déploiement sur Render

## 📋 Prérequis

- Un compte Render (gratuit) : https://render.com
- Une base de données PostgreSQL (Render propose PostgreSQL gratuit)
- Compte Stripe (si paiements activés)

## 🛠️ Configuration Rapide

### Option 1 : Déploiement Automatique (Recommandé)

1. **Connectez votre dépôt Git à Render**
   - Allez sur https://dashboard.render.com
   - Cliquez sur "New +" → "Blueprint"
   - Connectez votre dépôt GitHub/GitLab
   - Render détectera automatiquement le fichier `render.yaml`

2. **Render créera automatiquement :**
   - Le service web
   - Toutes les variables d'environnement nécessaires

### Option 2 : Déploiement Manuel

1. **Créez un service Web sur Render**
   - Allez sur https://dashboard.render.com
   - Cliquez sur "New +" → "Web Service"
   - Connectez votre dépôt

2. **Configurez le service :**
   - **Name:** supermarche-marketplace
   - **Region:** Frankfurt (ou votre région préférée)
   - **Branch:** main (ou votre branche principale)
   - **Runtime:** Node
   - **Build Command:** 
     ```
     npm install && npm run build && npm run db:push
     ```
   - **Start Command:** 
     ```
     npm start
     ```

## 🔐 Variables d'Environnement Requises

Ajoutez ces variables dans Render Dashboard → Service → Environment :

### Obligatoires
```env
NODE_ENV=production
DATABASE_URL=<votre_url_postgresql>
PORT=5000
SESSION_SECRET=<généré_automatiquement_ou_votre_secret>
```

### Pour Stripe (si utilisé)
```env
VITE_STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
```

### Pour Google Cloud Storage (si utilisé)
```env
GCS_BUCKET_NAME=<nom_bucket>
GCS_PROJECT_ID=<project_id>
GCS_CLIENT_EMAIL=<service_account_email>
GCS_PRIVATE_KEY=<private_key>
```

## 🗄️ Base de Données PostgreSQL

### Créer une base PostgreSQL sur Render

1. Dans Render Dashboard, cliquez sur "New +" → "PostgreSQL"
2. Nommez votre base : `supermarche-db`
3. Choisissez le plan gratuit
4. Cliquez sur "Create Database"
5. Copiez l'URL de connexion (Internal Database URL)
6. Ajoutez-la comme variable `DATABASE_URL` dans votre service web

**Note :** La migration de la base de données se fait automatiquement avec `npm run db:push` pendant le build.

## 📦 Structure du Build

Le processus de build fait :

1. **`npm install`** - Installe toutes les dépendances
2. **`npm run build`** - Compile le frontend (Vite) et backend (esbuild)
3. **`npm run db:push`** - Synchronise le schéma de la base de données
4. **`npm start`** - Lance l'application en production

## ✅ Vérification du Déploiement

Une fois déployé :

1. Ouvrez l'URL fournie par Render (ex: `https://supermarche-marketplace.onrender.com`)
2. Vérifiez que l'application se charge correctement
3. Testez la connexion à la base de données
4. Connectez-vous avec le compte admin par défaut :
   - **Email :** admin@supermarche.com
   - **Mot de passe :** admin123
   - ⚠️ **IMPORTANT :** Changez ces identifiants immédiatement en production !

## 🔄 Déploiements Automatiques

Render redéploie automatiquement votre application à chaque push sur votre branche principale.

## 🐛 Dépannage

### Erreur de Build
- Vérifiez les logs de build dans Render Dashboard
- Assurez-vous que toutes les dépendances sont dans `package.json`

### Erreur de Base de Données
- Vérifiez que `DATABASE_URL` est correctement configurée
- Assurez-vous que la base PostgreSQL est active
- Les bases gratuites Render s'arrêtent après 90 jours d'inactivité

### L'application ne démarre pas
- Vérifiez les logs dans Render Dashboard → Logs
- Assurez-vous que `PORT=5000` est défini
- Vérifiez que `NODE_ENV=production`

## 📊 Plan Gratuit Render

Le plan gratuit inclut :
- 750 heures/mois de runtime
- L'application s'arrête après 15 min d'inactivité
- Redémarrage automatique à la première requête (peut prendre 30-60s)
- PostgreSQL gratuit avec 256 MB RAM et 1 GB stockage

## 🚀 Mise à Niveau

Pour de meilleures performances en production :
- Passez au plan Starter (7$/mois) pour éviter les temps d'arrêt
- Augmentez la base de données si nécessaire

## 📝 Commandes Utiles

```bash
# Build local pour tester
npm run build

# Tester le build en production localement
NODE_ENV=production npm start

# Pousser les changements de schéma DB
npm run db:push

# Forcer les changements DB (si conflits)
npm run db:push -- --force
```

## 🔗 Liens Utiles

- Dashboard Render : https://dashboard.render.com
- Documentation Render : https://render.com/docs
- Support Render : https://render.com/support
