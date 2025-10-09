# 🚀 Guide de Déploiement Render - Étape par Étape

## ⚠️ IMPORTANT : Sélectionner Node.js, PAS Python !

Votre application est en **Node.js/TypeScript**. Si Render demande `requirements.txt`, vous avez sélectionné le **mauvais environnement**.

---

## 📝 MÉTHODE 1 : Blueprint (Plus Simple) ✨

### Étape 1 : Préparer le Dépôt
1. Poussez votre code sur GitHub/GitLab
2. Assurez-vous que `render.yaml` est dans le repo

### Étape 2 : Créer le Blueprint
1. Allez sur https://dashboard.render.com
2. Cliquez **"New +"** → **"Blueprint"**
3. Sélectionnez votre dépôt Git
4. Render détecte automatiquement `render.yaml`
5. Cliquez **"Apply"**

✅ **C'est tout !** Render configure automatiquement :
- Environment = Node ✓
- Build command ✓
- Start command ✓
- Variables d'environnement ✓

---

## 📝 MÉTHODE 2 : Configuration Manuelle

### Étape 1 : Créer le Service
1. Sur Render Dashboard
2. Cliquez **"New +"** → **"Web Service"**
3. Connectez votre repo Git

### Étape 2 : Configuration CRITIQUE ⚠️

**ATTENTION : Cette partie est CRUCIALE !**

```
Name: supermarche-marketplace
Region: Frankfurt (ou votre choix)
Branch: main
Runtime: ⚠️ SÉLECTIONNEZ "Node" ⚠️ (PAS Python !)
```

### Étape 3 : Commandes de Build/Start

```bash
Build Command:
npm install && npm run build && npm run db:push

Start Command:
npm start
```

### Étape 4 : Variables d'Environnement

Cliquez "Advanced" puis ajoutez :

```env
NODE_ENV=production
DATABASE_URL=<votre_postgresql_url>
PORT=5000
SESSION_SECRET=<générez_une_clé>
```

### Étape 5 : Créer le Service
Cliquez **"Create Web Service"**

---

## 🗄️ Créer la Base de Données PostgreSQL

### Avant de déployer l'app :

1. Dans Render Dashboard : **"New +"** → **"PostgreSQL"**
2. Nom : `supermarche-db`
3. Plan : Free
4. Cliquez **"Create Database"**
5. **Copiez "Internal Database URL"**
6. Collez dans la variable `DATABASE_URL` de votre service web

---

## ✅ Vérification

### Si tout est correct :
- ✅ Runtime = **Node** (visible dans le dashboard)
- ✅ Build logs montrent `npm install`
- ✅ Aucune mention de `requirements.txt`
- ✅ App accessible sur l'URL Render

### Si erreur `requirements.txt` :
- ❌ Runtime = Python (MAUVAIS !)
- 🔧 **Solution** : Supprimez et recréez avec **Node**

---

## 🎯 Fichiers Déjà Prêts

Votre projet contient déjà :

| Fichier | Description |
|---------|-------------|
| `package.json` | ✅ Dépendances Node.js |
| `render.yaml` | ✅ Config auto Blueprint |
| `.nvmrc` | ✅ Version Node (20.19.3) |
| Scripts npm | ✅ build, start, db:push |

**Aucun `requirements.txt` n'est nécessaire !**

---

## 🐛 Dépannage

### Problème : "requirements.txt required"
**Cause** : Environment = Python (mauvais)  
**Solution** : Recréez avec Environment = **Node**

### Problème : "Build failed"
**Cause** : DATABASE_URL manquant ou incorrect  
**Solution** : Vérifiez la variable d'environnement

### Problème : "App crashed"
**Cause** : Variables d'environnement manquantes  
**Solution** : Ajoutez NODE_ENV, PORT, DATABASE_URL

---

## 📞 Aide Rapide

1. **Utilisez Blueprint** si possible (méthode 1)
2. **Vérifiez Runtime = Node** si manuel (méthode 2)
3. **Ne créez JAMAIS** de fichier `requirements.txt`
4. **Consultez** `RENDER_FIX.md` si problèmes

---

## 🚀 Déploiement en 3 Min (Blueprint)

```bash
1. Push code sur GitHub
2. Render → New → Blueprint → Connecter repo
3. Apply → Attendre le build → C'est en ligne ! 🎉
```

**Temps estimé** : 3-5 minutes ⏱️
