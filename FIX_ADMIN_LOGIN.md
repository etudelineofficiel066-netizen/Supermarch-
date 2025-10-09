# 🔧 Solution : Admin ne peut pas se connecter sur Render

## 🔍 Diagnostic du Problème

Le compte admin par défaut ne fonctionne probablement pas car :

1. **La base de données n'a pas été initialisée** (le compte admin n'existe pas)
2. **Problème de cookies en production** (configuration HTTPS)
3. **Variables d'environnement manquantes**

---

## ✅ SOLUTION 1 : Créer le Compte Admin Manuellement

### Option A : Via l'Interface Web (Inscription)

1. **Allez sur votre app Render** : `https://votre-app.onrender.com`
2. **Créez un compte** via la page d'inscription
3. **Connectez-vous à la base de données** pour modifier le rôle :

```sql
-- Dans le SQL Editor de votre PostgreSQL Render
UPDATE users 
SET role = 'admin', status = 'approved' 
WHERE email = 'votre-email@exemple.com';
```

### Option B : Via SQL Direct

1. **Ouvrez Render Dashboard** → Votre PostgreSQL database
2. **Allez dans "Query"** ou utilisez psql
3. **Exécutez ce SQL** :

```sql
-- Vérifier si un admin existe déjà
SELECT * FROM users WHERE role = 'admin';

-- Si aucun admin, créez-en un :
INSERT INTO users (
  username, 
  email, 
  password, 
  role, 
  status,
  "storeName",
  "storeDescription",
  "storeCategory"
) VALUES (
  'admin',
  'admin@supermarche.com',
  -- Hash du mot de passe 'admin123' (généré avec scrypt)
  'e7c8bc68c9b4e1f2d3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0.1234567890abcdef1234567890abcdef',
  'admin',
  'approved',
  NULL,
  NULL,
  NULL
);
```

**⚠️ IMPORTANT** : Ce hash est un exemple. Utilisez la méthode ci-dessous pour créer le bon hash.

---

## ✅ SOLUTION 2 : Script de Création Admin (Recommandé)

### Étape 1 : Créer le script

Créez un fichier `create-admin.js` à la racine :

```javascript
import { scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';
import { neon } from '@neondatabase/serverless';

const scryptAsync = promisify(scrypt);

async function createAdmin() {
  const sql = neon(process.env.DATABASE_URL);
  
  // Hash du mot de passe
  const password = 'admin123';
  const salt = randomBytes(16).toString("hex");
  const buf = await scryptAsync(password, salt, 64);
  const hashedPassword = `${buf.toString("hex")}.${salt}`;
  
  // Vérifier si admin existe
  const existing = await sql`SELECT * FROM users WHERE role = 'admin'`;
  
  if (existing.length > 0) {
    console.log('❌ Un admin existe déjà');
    return;
  }
  
  // Créer l'admin
  await sql`
    INSERT INTO users (
      username, email, password, role, status,
      "storeName", "storeDescription", "storeCategory"
    ) VALUES (
      'admin',
      'admin@supermarche.com',
      ${hashedPassword},
      'admin',
      'approved',
      NULL,
      NULL,
      NULL
    )
  `;
  
  console.log('✅ Admin créé avec succès !');
  console.log('Email: admin@supermarche.com');
  console.log('Mot de passe: admin123');
  console.log('⚠️ CHANGEZ CE MOT DE PASSE EN PRODUCTION !');
}

createAdmin().catch(console.error);
```

### Étape 2 : Exécuter le script sur Render

Dans Render Dashboard → Shell :

```bash
node create-admin.js
```

---

## ✅ SOLUTION 3 : Vérifier les Variables d'Environnement

### Vérifiez dans Render Dashboard → Environment :

```env
✅ DATABASE_URL=postgresql://...  (doit être défini)
✅ SESSION_SECRET=...             (doit être défini)
✅ NODE_ENV=production            (doit être défini)
```

**Si `SESSION_SECRET` manque**, ajoutez-le :
```
SESSION_SECRET=votre-clé-secrète-aléatoire-ici
```

---

## ✅ SOLUTION 4 : Forcer l'Initialisation

### Méthode : Redéployer avec initialisation

Dans `server/index.ts`, l'initialisation se fait au démarrage mais peut échouer.

**Vérifiez les logs Render** :
1. Render Dashboard → Votre service → Logs
2. Cherchez : `"✓ Compte administrateur par défaut créé"`
3. Si vous voyez des erreurs de DB, la base n'est pas connectée

**Pour forcer la réinitialisation** :

```bash
# Dans Render Shell
npm run db:push --force
```

---

## 🔍 Diagnostic : Tester la Connexion

### Test 1 : Vérifier si le compte existe

```bash
# Dans PostgreSQL Query Editor Render
SELECT id, username, email, role, status FROM users WHERE role = 'admin';
```

**Résultat attendu** : Une ligne avec `admin@supermarche.com`

### Test 2 : Tester le login via API

```bash
curl -X POST https://votre-app.onrender.com/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@supermarche.com","password":"admin123"}'
```

**Réponse attendue** : JSON avec les infos user

---

## 🐛 Problèmes Courants

### ❌ Erreur : "Invalid credentials"
**Cause** : Compte admin n'existe pas ou mauvais mot de passe  
**Solution** : Utilisez Solution 1 ou 2

### ❌ Erreur : "Session not working"
**Cause** : SESSION_SECRET manquant ou cookies HTTPS  
**Solution** : Vérifiez SESSION_SECRET dans Environment

### ❌ Erreur : "Database connection failed"
**Cause** : DATABASE_URL incorrect  
**Solution** : Vérifiez l'URL de la base PostgreSQL

---

## 🚀 Solution Rapide (5 min)

**Méthode la plus simple** :

1. **Inscrivez-vous** normalement sur l'app
2. **Connectez-vous à PostgreSQL** sur Render
3. **Exécutez** :
   ```sql
   UPDATE users SET role = 'admin', status = 'approved' 
   WHERE email = 'votre-email@exemple.com';
   ```
4. **Reconnectez-vous** → Vous êtes admin ! ✅

---

## 📞 Vérification Finale

Après avoir créé l'admin :

1. Allez sur `https://votre-app.onrender.com/login`
2. Email : `admin@supermarche.com`
3. Mot de passe : `admin123`
4. ✅ Vous devriez être connecté en tant qu'admin

**⚠️ IMPORTANT** : Changez le mot de passe admin immédiatement en production !
