# Overview

This is a full-stack e-commerce marketplace application built with React, Express.js, and PostgreSQL. The global platform connects international merchants with customers worldwide, allowing merchants to sell products through their own stores while administrators manage the marketplace. The application features user authentication, product management, order processing, payment integration with Stripe, and comprehensive dashboards for different user roles.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes

## Système de Livraison Complet (2025-08-20)
- **Infrastructure complète** : Tables delivery_zones, carriers, delivery_tracking avec toutes les relations
- **API robuste** : Routes de calcul, suivi, gestion des statuts et assignation des transporteurs
- **Interface utilisateur** : Calculateur intégré au panier avec sélection zones et types de livraison
- **Page de suivi** : Interface complète de tracking avec historique détaillé
- **Gestion administrative** : Dashboard admin avec assignation transporteurs et mise à jour statuts
- **Navigation améliorée** : Lien "Suivi" dans la barre de navigation principale
- **Calculs intelligents** : Livraison gratuite automatique ≥50 000 F CFA, zones géographiques
- **7 zones couvertes** : Dakar Centre/Banlieue, Thiès, Kaolack, Saint-Louis, Ziguinchor, Autres régions
- **3 transporteurs** : Express Dakar (moto), Livraison Rapide SN (voiture), Transport Sénégal (camion)
- **Composants réutilisables** : OrderDeliveryInfo, AdminDeliveryManagement pour extensions futures
- **Base de données optimisée** : Colonnes de livraison ajoutées, contraintes et index appropriés

## Améliorations Avancées du Système de Panier (2025-01-20)
- **Fonctionnalités intelligentes** : Auto-sauvegarde, historique et restauration de panier
- **Gestion des favoris** : Système de wishlist intégré avec boutons cœur
- **Interface utilisateur moderne** : Onglets panier/résumé, badges de valeur (Basique/Standard/Premium)
- **Calculs financiers avancés** : TVA automatique (18%), frais de livraison intelligents, livraison gratuite
- **Actions rapides** : Duplication d'articles, modifications en bloc, boutons d'action compacts
- **Indicateurs visuels** : Barre de progression pour livraison gratuite, estimations de délai
- **Optimisations techniques** : useCallback pour performances, détection d'inactivité, sauvegarde périodique
- **Expérience enrichie** : Statistiques d'usage, catégories favorites, paniers abandonnés
- **Interface responsive** : Sidebar élargie, fonctions avancées dépliables, design moderne

## Enrichissement des Catégories de Produits (2025-01-20)
- Ajout de 9 nouvelles catégories : Alimentation, Beauté, Auto, Santé, Art, Bijoux, Agriculture, Textile traditionnel, Artisanat local
- Catégories adaptées au marché ouest-africain avec secteurs locaux spécialisés
- Mise à jour cohérente dans toutes les interfaces : page d'accueil, tableau de bord marchand, inscription
- Classes Tailwind CSS fixes pour éviter les problèmes de génération dynamique
- 15 catégories totales avec icônes colorées et fonctionnalité de filtrage

## Migration Monétaire vers F CFA (2025-01-20)
- Mise à jour de toutes les références monétaires d'euros vers Franc CFA (F CFA)
- Changement de la devise Stripe de "eur" vers "xof" (code ISO pour F CFA)
- Mise à jour des affichages dans l'interface d'administration
- Remplacement de l'icône Euro par DollarSign dans l'interface
- Formatage monétaire déjà configuré pour F CFA dans la bibliothèque currency.ts

## Fonctionnalité de Création d'Administrateurs (2025-01-20)
- Nouveau système pour créer des administrateurs depuis l'interface d'administration
- API endpoints ajoutés : `POST /api/admin/create-admin` et `GET /api/admin/admins`
- Interface dédiée avec formulaire de création dans l'admin dashboard
- Validation des champs : nom d'utilisateur, email, prénom, nom, mot de passe
- Vérification des doublons pour email et nom d'utilisateur
- Section "Gestion des Administrateurs" avec liste de tous les administrateurs existants
- Indication de l'administrateur actuel dans la liste

## Suppression des Marchands Approuvés (2025-01-20)
- Boutons de suppression ajoutés pour les marchands approuvés
- Confirmation avant suppression avec nom du marchand
- API endpoint : `DELETE /api/admin/merchants/:id`
- Suppression en cascade des produits associés au marchand
- Boutons visibles uniquement dans les onglets "Approuvés" et "Tous"

## Système de Filtration Avancé des Produits (2025-01-20)
- Système de filtration intelligent avec logique optimale pour navigation marketplace
- Recherche textuelle avancée (nom, description, catégorie, marchand)
- Filtres par catégorie avec 15 catégories localisées pour l'Afrique de l'Ouest
- Filtres de prix avec gammes prédéfinies et prix personnalisés en F CFA
- Système de tri (plus récents, prix croissant/décroissant, alphabétique)
- Interface utilisateur intuitive avec filtres actifs visibles
- Composant SearchFilters réutilisable avec état collapsible
- Logique de filtrage combiné (recherche + catégorie + prix + tri)
- Compteur de résultats dynamique et messages contextuels
- Performance optimisée avec useMemo pour filtrage en temps réel
- Image hero marketplace ouest-africaine authentique générée
- Section hero redesignée avec superposition d'image et texte optimisé

## Optimisations Système et UX (2025-01-20)
- Système de gestion d'erreurs avec Error Boundary pour une meilleure stabilité
- Composants de chargement et squelettes pour améliorer l'expérience utilisateur
- Middleware de validation et rate limiting pour sécuriser les API
- Hook de panier local avec persistance et validation multi-marchands
- Composants réutilisables pour badges de catégories et statuts
- Index de recherche textuelle français pour performance des requêtes
- Headers de sécurité et middleware de logging pour production

## Optimisation Base de Données pour Gros Volumes (2025-01-20)
- PostgreSQL configuré avec des index optimisés pour performance sur gros volumes
- 19 index stratégiques créés sur les colonnes critiques (email, merchant_id, status, etc.)
- Service de monitoring intégré avec statistiques automatiques au démarrage
- Système d'optimisation automatique périodique (VACUUM ANALYZE toutes les heures)
- Schema étendu avec champs supplémentaires pour e-commerce avancé (SKU, tags, variantes, etc.)
- Précision augmentée pour les montants (12 décimales au lieu de 10)
- Structure prête pour des millions d'enregistrements avec performance maintenue

## Interface Administrateur Améliorée - Gestion Complète des Marchands (2025-01-20)
- Interface administrateur avec système d'onglets pour tous les marchands
- Affichage détaillé des informations personnelles et de localisation
- Données des marchands conservées après approbation pour sécurité clients
- Onglets séparés : "En Attente", "Approuvés", "Tous"
- Informations organisées en sections colorées : Boutique, Personnel, Localisation, Documents
- API endpoints ajoutés : `/api/admin/merchants/approved` et `/api/admin/merchants/all`

## Compte Administrateur Par Défaut (2025-01-20)
- Compte administrateur par défaut créé automatiquement au démarrage du serveur
- Email: admin@supermarche.com
- Mot de passe: admin123
- Suppression de l'option d'inscription administrateur dans le formulaire d'inscription
- Seuls les marchands peuvent s'inscrire via l'interface utilisateur

# System Architecture

## Frontend Architecture

The client-side is built with React and TypeScript, utilizing a component-based architecture with the following key decisions:

- **UI Framework**: shadcn/ui components with Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS for utility-first styling with custom color schemes and responsive design
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Payment Processing**: Stripe React components for secure payment handling

The application follows a role-based access pattern with protected routes and different dashboards for merchants, admins, and public users.

## Backend Architecture

The server-side uses Node.js with Express.js following a RESTful API design:

- **Framework**: Express.js with TypeScript for type safety
- **Authentication**: Passport.js with local strategy and session-based authentication
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: PostgreSQL-backed session storage for scalability
- **API Structure**: Role-based middleware for authorization (merchant, admin, public)

The backend implements middleware layers for authentication, authorization, and request logging.

## Data Storage

- **Primary Database**: PostgreSQL with Neon serverless for scalability
- **ORM**: Drizzle ORM with schema-first approach for type safety
- **Schema Design**: 
  - Users table with role-based access (merchant, admin)
  - Products linked to merchants with inventory tracking
  - Orders with order items for detailed transaction records
  - Status enums for order tracking and merchant approval workflows

## Authentication & Authorization

- **Strategy**: Session-based authentication using Passport.js
- **Password Security**: Scrypt hashing with salt for secure password storage
- **Role-Based Access**: Three user roles (customer, merchant, admin) with different permissions
- **Merchant Approval**: Admin-controlled merchant approval process before store activation

## External Dependencies

- **Payment Processing**: Stripe for secure payment handling and merchant payouts
- **Database Hosting**: Neon PostgreSQL for serverless database management
- **File Storage**: Google Cloud Storage integration for product images and assets
- **File Upload**: Uppy for drag-and-drop file uploads with AWS S3 compatibility
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Development Tools**: Vite for fast development and build processes with HMR support

The application architecture emphasizes type safety, scalability, and separation of concerns while providing a comprehensive e-commerce solution for multi-vendor marketplaces.