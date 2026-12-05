<div align="center">

<h1>🔧 FixIt ENSA</h1>

<p><b>Application web de gestion des demandes de maintenance de l'ENSA Fès</b></p>

<p>Signalez un problème · Suivez son traitement · Pilotez la maintenance</p>

<p>
  <img alt="Java" src="https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white">
  <img alt="Spring Boot" src="https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F?logo=springboot&logoColor=white">
  <img alt="Angular" src="https://img.shields.io/badge/Angular-18-DD0031?logo=angular&logoColor=white">
  <img alt="MySQL" src="https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white">
  <img alt="JWT" src="https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white">
  <img alt="OpenAPI" src="https://img.shields.io/badge/API-OpenAPI%203-85EA2D?logo=swagger&logoColor=black">
</p>

<img src="FixIt_ENSA_README/docs/images/login.jpg" alt="Page de connexion FixIt ENSA" width="85%">

</div>

---

## 📑 Sommaire

- [À propos](#-à-propos)
- [Fonctionnalités](#-fonctionnalités)
- [Aperçu de l'application](#-aperçu-de-lapplication)
- [Architecture](#-architecture)
- [Workflow d'un signalement](#-workflow-dun-signalement)
- [Modèle de données](#-modèle-de-données)
- [Rôles et permissions](#-rôles-et-permissions)
- [Stack technique](#-stack-technique)
- [Installation et lancement](#-installation-et-lancement)
- [Comptes de démonstration](#-comptes-de-démonstration)
- [API REST et Swagger](#-api-rest-et-swagger)
- [Sécurité](#-sécurité)
- [Structure du projet](#-structure-du-projet)
- [Perspectives](#-perspectives)
- [Équipe](#-équipe)

---

## 🎯 À propos

**FixIt ENSA** centralise les signalements de maintenance (électricité, plomberie, climatisation, informatique, mobilier…) de l'École Nationale des Sciences Appliquées de Fès. Étudiants, enseignants et personnels déclarent un incident avec description, localisation et photo ; l'administration l'affecte à un technicien ; le demandeur valide la réparation. Chaque étape est **tracée** et **notifiée**.

## ✨ Fonctionnalités

| | Fonctionnalité |
|---|---|
| 📝 | Création de signalements avec catégorie, bâtiment, salle, priorité et **photo** |
| 🔎 | Liste paginée avec **recherche** et filtres (statut, priorité, catégorie, bâtiment) |
| 👷 | **Affectation / réaffectation** de techniciens par l'administrateur |
| 🔄 | Workflow à 5 statuts : *Nouveau → Affecté → En cours → Résolu → Clôturé* |
| ✅ | **Validation ou refus motivé** de la réparation par le demandeur |
| 🕒 | **Historique** horodaté de chaque transition |
| 🔔 | **Notifications** ciblées avec badge de messages non lus |
| 📊 | **Tableaux de bord** (KPI + graphiques Chart.js) adaptés à chaque rôle |
| 👥 | Gestion des comptes et des référentiels (administrateur) |
| 🔐 | Authentification **JWT**, mots de passe BCrypt, droits par rôle |
| 📚 | API documentée avec **Swagger UI** |

## 🖼️ Aperçu de l'application

### Espace demandeur

<table>
  <tr>
    <td width="50%"><img src="FixIt_ENSA_README/docs/images/dashboard-requester.jpg" alt="Tableau de bord demandeur"><br><sub><b>Tableau de bord</b> : suivi de ses signalements</sub></td>
    <td width="50%"><img src="FixIt_ENSA_README/docs/images/tickets-list.jpg" alt="Liste des signalements"><br><sub><b>Mes signalements</b> : recherche et filtres</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="FixIt_ENSA_README/docs/images/ticket-detail.jpg" alt="Détail d'un signalement"><br><sub><b>Détail</b> : description, photo, informations</sub></td>
    <td width="50%"><img src="FixIt_ENSA_README/docs/images/ticket-photo.jpg" alt="Signalement avec photo"><br><sub><b>Signalement avec photo</b> (priorité Haute)</sub></td>
  </tr>
</table>

### Espace administrateur

<p align="center"><img src="FixIt_ENSA_README/docs/images/dashboard-admin-kpis.jpg" alt="Tableau de bord administrateur : indicateurs" width="90%"><br><sub><b>Vue d'ensemble</b> : signalements, ouverts, à affecter, en cours, à valider, clôturés, délai moyen</sub></p>

<p align="center"><img src="FixIt_ENSA_README/docs/images/dashboard-admin-charts.jpg" alt="Tableau de bord administrateur : graphiques" width="90%"><br><sub><b>Statistiques</b> : statut, évolution sur 6 mois, catégorie, bâtiment, priorité, charge des techniciens</sub></p>

<p align="center"><img src="FixIt_ENSA_README/docs/images/assign-dialog.jpg" alt="Affectation d'un technicien" width="90%"><br><sub><b>Affectation</b> d'un technicien et ajustement de la priorité</sub></p>

### Espace technicien

<table>
  <tr>
    <td width="50%"><img src="FixIt_ENSA_README/docs/images/dashboard-technician.jpg" alt="Tableau de bord technicien"><br><sub><b>Tableau de bord</b> : mes interventions</sub></td>
    <td width="50%"><img src="FixIt_ENSA_README/docs/images/technician-interventions.jpg" alt="Mes interventions"><br><sub><b>Mes interventions</b> : uniquement les tickets affectés</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="FixIt_ENSA_README/docs/images/notifications.jpg" alt="Notifications"><br><sub><b>Notifications</b> d'affectation</sub></td>
    <td width="50%" align="center"><img src="FixIt_ENSA_README/docs/images/ticket-history.jpg" alt="Historique d'un signalement" width="55%"><br><sub><b>Historique</b> complet du ticket</sub></td>
  </tr>
</table>

## 🏗️ Architecture

Architecture en trois couches : frontend Angular, API REST Spring Boot sécurisée par JWT, base MySQL.

<p align="center"><img src="docs/images/architecture.png" alt="Architecture générale" width="90%"></p>

<table>
  <tr>
    <td width="50%" align="center"><img src="FixIt_ENSA_README/docs/images/layers.png" alt="Architecture en couches" height="520"><br><sub>Couches présentation, métier et données</sub></td>
    <td width="50%" align="center"><img src="FixIt_ENSA_README/docs/images/backend-flow.png" alt="Flux backend" height="520"><br><sub>Flux d'une requête dans le backend</sub></td>
  </tr>
</table>

## 🔄 Workflow d'un signalement

<p align="center"><img src="FixIt_ENSA_README/docs/images/workflow.png" alt="Workflow des statuts" width="70%"></p>

Toute transition invalide est rejetée par l'API (`400`). Un refus de validation ramène le ticket à **En cours**, avec un motif obligatoire.

## 🗄️ Modèle de données

<p align="center"><img src="FixIt_ENSA_README/docs/images/database-model.png" alt="Modèle de données" width="70%"></p>

Sept tables : `users`, `categories`, `buildings`, `rooms`, `tickets`, `ticket_history`, `notifications`. Le schéma est géré par `database/schema.sql` (`ddl-auto=none`).

## 🔑 Rôles et permissions

| Action | ADMIN | TECHNICIAN | STUDENT (demandeur) |
|---|:-:|:-:|:-:|
| Créer un signalement | ✅ | ❌ | ✅ |
| Voir les signalements | tous | ceux qui lui sont affectés | les siens |
| Affecter / réaffecter | ✅ | ❌ | ❌ |
| Démarrer / résoudre | ❌ | ✅ (ses tickets) | ❌ |
| Valider (clôturer) ou refuser | ✅ | ❌ | ✅ (ses tickets) |
| Gérer comptes et référentiels | ✅ | ❌ | ❌ |

## 🧰 Stack technique

| Couche | Technologies |
|---|---|
| **Backend** | Java 17, Spring Boot 3.3, Spring Security + JWT (jjwt 0.12), Spring Data JPA, Bean Validation, springdoc-openapi 2.6 |
| **Frontend** | Angular 18 (composants standalone, lazy loading), Angular Material 18, Chart.js 4, RxJS |
| **Base de données** | MySQL 8 (InnoDB, utf8mb4) |
| **Outils** | Maven, Angular CLI, Spring Tools |

## 🚀 Installation et lancement

### Prérequis

JDK 17+, Maven 3.9+ (ou le Maven de Spring Tools), MySQL 8, Node.js 20 LTS (18.19+ minimum) et `npm i -g @angular/cli@18`.

### 1. Base de données

```bash
mysql -u root -p < database/schema.sql   # recrée la base fixit_ensa (efface l'existante)
mysql -u root -p < database/data.sql     # comptes, référentiels et signalements de démonstration
```

Identifiants MySQL par défaut dans `backend/src/main/resources/application.yml`. Variables d'environnement disponibles : `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `UPLOAD_DIR`.

### 2. Backend

```bash
cd backend
mvn spring-boot:run
```

Ou, dans Spring Tools : **Import ▸ Existing Maven Projects**, puis **Run As ▸ Spring Boot App** (`ma.ensaf.fixit.FixItApplication`).

- API : <http://localhost:8080/api>
- Swagger UI : <http://localhost:8080/swagger-ui.html>

### 3. Frontend

```bash
npm install
npm start        # http://localhost:4200 (proxy /api → http://localhost:8080)
```

> Si votre frontend est dans un sous-dossier `frontend/`, exécutez d'abord `cd frontend`.

## 👤 Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | `admin@ensaf.ac.ma` | `Admin@123` |
| Technicien | `tech1@ensaf.ac.ma`, `tech2@…`, `tech3@…` | `Tech@123` |
| Demandeur (étudiant) | `student1@ensaf.ac.ma`, `student2@…`, `student3@…` | `Student@123` |
| Demandeur (enseignant) | `teacher1@ensaf.ac.ma` | `Student@123` |

> ⚠️ Comptes destinés aux tests uniquement : à changer avant toute mise en production.

### Scénario de test rapide

1. **Demandeur** : *Nouveau signalement* avec photo → statut **Nouveau**.
2. **Admin** : ouvrir le ticket → **Affecter** à un technicien → **Affecté**.
3. **Technicien** : *Mes interventions* → **Démarrer** → **Marquer comme résolu** (note) → **Résolu**.
4. **Demandeur** : **Valider** (→ **Clôturé**) ou **Refuser** avec motif (→ **En cours**).

## 📚 API REST et Swagger

L'API est documentée automatiquement et testable depuis Swagger UI (bouton **Authorize** : coller le jeton JWT retourné par `/api/auth/login`).

<table>
  <tr>
    <td width="33%"><img src="docs/images/swagger-users-list.jpg" alt="GET /api/users"><br><sub><code>GET /api/users</code></sub></td>
    <td width="33%"><img src="docs/images/swagger-users-update.jpg" alt="PUT /api/users/{id}"><br><sub><code>PUT /api/users/{id}</code></sub></td>
    <td width="33%"><img src="docs/images/swagger-validate.jpg" alt="PATCH /api/tickets/{id}/validate"><br><sub><code>PATCH /api/tickets/{id}/validate</code></sub></td>
  </tr>
</table>

| Méthode | Endpoint | Accès |
|---|---|---|
| `POST` | `/api/auth/login`, `/api/auth/register` | Public |
| `GET` | `/api/auth/me` | Connecté |
| `GET` | `/api/tickets`, `/api/tickets/{id}`, `/api/tickets/{id}/history` | Connecté (selon rôle) |
| `POST` | `/api/tickets` (multipart + photo) | Admin, demandeur |
| `PATCH` | `/api/tickets/{id}/assign` | Admin |
| `PATCH` | `/api/tickets/{id}/start`, `/resolve` | Technicien |
| `PATCH` | `/api/tickets/{id}/validate` | Admin, demandeur |
| `GET` | `/api/dashboard/stats` | Connecté |
| `GET` `PATCH` | `/api/notifications`, `/unread-count`, `/{id}/read`, `/read-all` | Connecté |
| `GET` `POST` `PUT` | `/api/users`, `/api/users/technicians`, `/api/users/{id}` | Admin |
| `GET` `POST` | `/api/categories`, `/api/buildings`, `/api/rooms` | Lecture : connecté · Création : admin |

Exemple avec `curl` :

```bash
TOKEN=$(curl -s -X POST localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@ensaf.ac.ma","password":"Admin@123"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')

curl -s -H "Authorization: Bearer $TOKEN" 'localhost:8080/api/tickets?status=NEW&page=0&size=5'
curl -s -H "Authorization: Bearer $TOKEN" localhost:8080/api/dashboard/stats
```

## 🛡️ Sécurité

- JWT stateless (expiration 8 h), mots de passe hachés **BCrypt**.
- Droits vérifiés côté serveur (`@PreAuthorize` + contrôles métier) et côté interface (guards Angular).
- CORS limité à `http://localhost:4200`.
- Photos : formats JPEG/PNG/WEBP/GIF, contrôle du contenu réel, 5 Mo maximum, noms UUID, accès réservé aux personnes autorisées sur le ticket.
- Erreurs uniformisées (`ApiError`) via un gestionnaire global.

**Avant toute mise en production** : définir `JWT_SECRET`, changer les mots de passe de démonstration et servir en HTTPS.

## 📁 Structure du projet

```text
fixit-ensa/
├── README.md
├── database/
│   ├── schema.sql
│   └── data.sql
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/ma/ensaf/fixit/
│       │   ├── FixItApplication.java
│       │   ├── config/          (OpenApiConfig, CorsConfig, WebConfig, DataInitializer)
│       │   ├── security/        (SecurityConfig, JwtService, JwtAuthFilter, UserDetailsServiceImpl)
│       │   ├── entity/          (User, Building, Room, Category, Ticket, TicketHistory, Notification + enums)
│       │   ├── repository/      (un par entité + TicketSpecifications)
│       │   ├── dto/             (request/ et response/)
│       │   ├── service/         (AuthService, TicketService, UserService, NotificationService,
│       │   │                     FileStorageService, DashboardService, ReferenceService)
│       │   ├── controller/      (AuthController, TicketController, UserController,
│       │   │                     NotificationController, DashboardController, ReferenceController)
│       │   ├── exception/       (ResourceNotFound, BadRequest, Forbidden, GlobalExceptionHandler)
│       │   └── mapper/
│       └── resources/application.yml
└── frontend/
    ├── package.json, angular.json, proxy.conf.json
    └── src/app/
        ├── core/        (auth.service, jwt.interceptor, error.interceptor, guards, models)
        ├── layout/      (shell avec sidenav + toolbar + cloche de notifications)
        ├── features/
        │   ├── auth/         (login, register)
        │   ├── tickets/      (liste filtrable, création, détail + historique)
        │   ├── dashboard/    (cartes KPI + graphiques)
        │   ├── users/        (admin : gestion des comptes)
        │   └── notifications/
        └── shared/      (status-chip, confirm-dialog)
```

## 🔭 Perspectives

- Tests automatisés (JUnit/Mockito, tests e2e) et intégration continue
- Notifications par email et temps réel (WebSocket)
- Conteneurisation Docker et déploiement HTTPS
- Jeton de rafraîchissement, plusieurs pièces jointes, export PDF/Excel
- Migrations de base de données (Flyway/Liquibase)

## 👩‍💻 Équipe

Projet réalisé par **Siham TALBI** et **Ferdaws MASROUR**, sous l'encadrement du **Professeur M. AMANE**, à l'**École Nationale des Sciences Appliquées de Fès**.
