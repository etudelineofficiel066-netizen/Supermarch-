#!/usr/bin/env node

/**
 * Script pour créer un compte administrateur
 * Usage: node create-admin.js
 */

import { scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';
import { neon } from '@neondatabase/serverless';

const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString("hex")}.${salt}`;
}

async function createAdmin() {
  console.log('🔧 Création du compte administrateur...\n');

  if (!process.env.DATABASE_URL) {
    console.error('❌ Erreur: DATABASE_URL non défini');
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);
  
  try {
    // Vérifier si un admin existe déjà
    const existingAdmin = await sql`
      SELECT id, email, username FROM users WHERE role = 'admin' LIMIT 1
    `;
    
    if (existingAdmin.length > 0) {
      console.log('ℹ️  Un compte administrateur existe déjà :');
      console.log(`   Email: ${existingAdmin[0].email}`);
      console.log(`   Username: ${existingAdmin[0].username}`);
      console.log(`   ID: ${existingAdmin[0].id}\n`);
      console.log('✅ Aucune action nécessaire.');
      return;
    }
    
    // Créer le hash du mot de passe
    const hashedPassword = await hashPassword('admin123');
    
    // Créer le compte admin
    const result = await sql`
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
        ${hashedPassword},
        'admin',
        'approved',
        NULL,
        NULL,
        NULL
      )
      RETURNING id, email, username, role
    `;
    
    console.log('✅ Compte administrateur créé avec succès !\n');
    console.log('📧 Email: admin@supermarche.com');
    console.log('🔑 Mot de passe: admin123');
    console.log('👤 Username: admin');
    console.log('🆔 ID:', result[0].id);
    console.log('\n⚠️  IMPORTANT: Changez ce mot de passe immédiatement en production !');
    
  } catch (error) {
    console.error('❌ Erreur lors de la création du compte admin:', error.message);
    process.exit(1);
  }
}

createAdmin()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
  });
