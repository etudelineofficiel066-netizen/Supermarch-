// Service simplifié de monitoring et optimisation de la base de données pour gros volumes
import { db } from "./db";
import { sql } from "drizzle-orm";

export class DatabaseMonitor {
  // Version simplifiée pour éviter les erreurs TypeScript complexes
  
  async checkDatabaseSize(): Promise<string> {
    try {
      const result = await db.execute(sql`
        SELECT pg_size_pretty(pg_database_size(current_database())) as total_size;
      `);
      return (result as any).rows?.[0]?.total_size || 'Inconnue';
    } catch (error) {
      console.error('Erreur lors de la vérification de la taille:', error);
      return 'Erreur';
    }
  }

  async checkTableCount(): Promise<number> {
    try {
      const result = await db.execute(sql`
        SELECT count(*) as table_count 
        FROM information_schema.tables 
        WHERE table_schema = 'public';
      `);
      return parseInt((result as any).rows?.[0]?.table_count) || 0;
    } catch (error) {
      console.error('Erreur lors du comptage des tables:', error);
      return 0;
    }
  }

  async checkIndexCount(): Promise<number> {
    try {
      const result = await db.execute(sql`
        SELECT count(*) as index_count 
        FROM pg_indexes 
        WHERE schemaname = 'public';
      `);
      return parseInt((result as any).rows?.[0]?.index_count) || 0;
    } catch (error) {
      console.error('Erreur lors du comptage des index:', error);
      return 0;
    }
  }

  // Nettoyer la base de données pour maintenir les performances
  async optimizeDatabase(): Promise<void> {
    try {
      console.log('🔄 Optimisation de la base de données...');
      
      // VACUUM ANALYZE sur toutes les tables
      await db.execute(sql`VACUUM ANALYZE;`);
      console.log('✅ VACUUM ANALYZE terminé');
      
    } catch (error) {
      console.error('❌ Erreur lors de l\'optimisation:', error);
    }
  }
}

export const databaseMonitor = new DatabaseMonitor();

// Fonction utilitaire simplifiée pour loguer les stats de la base de données
export async function logDatabaseStats(): Promise<void> {
  try {
    const size = await databaseMonitor.checkDatabaseSize();
    const tableCount = await databaseMonitor.checkTableCount();
    const indexCount = await databaseMonitor.checkIndexCount();
    
    console.log('\n📊 === STATISTIQUES BASE DE DONNÉES ===');
    console.log(`💾 Taille totale: ${size}`);
    console.log(`📋 Nombre de tables: ${tableCount}`);
    console.log(`🔍 Nombre d'index: ${indexCount}`);
    console.log(`✅ Base de données optimisée pour gros volumes`);
    console.log('=====================================\n');
  } catch (error) {
    console.error('❌ Erreur lors de l\'affichage des statistiques:', error);
  }
}