# 🏥 Tabib Ouarzazate - Plateforme Médicale SaaS (Clone Nabady)

Tabib Ouarzazate est une plateforme web moderne et professionnelle de gestion de rendez-vous médicaux pour les cabinets de la région de Ouarzazate au Maroc. L'application est structurée avec un backend API REST Laravel 11 et un frontend React.js fluide sous Vite.

---

## 🚀 Fonctionnalités Clés

### 🧑 Spécifique Patient
- Recherche intelligente de médecins par nom ou spécialité.
- Prise de rendez-vous en ligne avec sélection du type (au cabinet, à domicile, ou téléconsultation vidéo).
- Choix dynamique de créneaux horaires selon les disponibilités réelles du médecin.
- Annulation et suivi de ses rendez-vous depuis un dashboard moderne.

### 👨‍⚕️ Spécifique Médecin
- Dashboard d'activité avec statistiques (revenus, total patients, rendez-vous du jour, note de satisfaction).
- Acceptation, refus et complétion des rendez-vous en temps réel.
- Gestion complète de son profil médical, spécialité, tarifs et plannings.

### 👑 Spécifique Administrateur
- Statistiques globales de la plateforme (évolution des inscriptions, répartition des rendez-vous).
- Validation et activation des profils de médecins.
- Suspension ou réactivation des comptes utilisateurs (médecins & patients).

---

## 🛠️ Stack Technique

- **Backend**: Laravel 11 (API REST sécurisée), Laravel Sanctum (Authentification API).
- **Frontend**: React.js + Vite, TailwindCSS (design épuré, responsive, médical).
- **Base de données**: SQLite (configuré par défaut pour tests rapides, prêt pour MySQL).
- **State Management**: Zustand.
- **Client HTTP**: Axios (avec intercepteur de token d'authentification).

---

## 📦 Instructions d'Installation & Lancement

### Prerequis
Assurez-vous d'avoir installé **PHP >= 8.2**, **Composer** et **Node.js**.

### 1. Configuration & Démarrage du Backend
1. Rendez-vous dans le dossier backend :
   ```bash
   cd backend
   ```
2. Installez les dépendances :
   ```bash
   composer install
   ```
3. Copiez le fichier d'environnement et générez la clé de l'application (déjà fait si le dossier a été configuré automatiquement) :
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. Exécutez les migrations et alimentez la base de données avec les données de démonstration (médecins, patients, spécialités de Ouarzazate) :
   ```bash
   php artisan migrate:fresh --seed
   ```
5. Lancez le serveur local de Laravel :
   ```bash
   php artisan serve
   ```
   Le backend tourne maintenant sur `http://localhost:8000`.

### 2. Configuration & Démarrage du Frontend
1. Ouvrez un nouveau terminal et rendez-vous dans le dossier frontend :
   ```bash
   cd frontend
   ```
2. Installez les dépendances Node.js :
   ```bash
   npm install
   ```
3. Lancez le serveur de développement Vite :
   ```bash
   npm run dev
   ```
   Le site web est accessible sur `http://localhost:3000`.

---

## 🔑 Comptes de Démonstration (Mot de passe: `password`)

Vous pouvez utiliser les comptes pré-créés suivants pour tester tous les rôles instantanément :

- 👑 **Admin**: `admin@tabib.ma`
- 👨‍⚕️ **Médecin**: `doctor1@tabib.ma` (et de `doctor1` à `doctor8`)
- 🧑 **Patient**: `patient1@tabib.ma` (et de `patient1` à `patient5`)
