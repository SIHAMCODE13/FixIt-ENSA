# 🔧 FixIt ENSA — Gestion intelligente de la maintenance

<p align="center">
  **Une plateforme web centralisée pour signaler, suivre et gérer les incidents de maintenance au sein de l'ENSA.**
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Angular-Frontend-DD0031?logo=angular&logoColor=white" />
  <img src="https://img.shields.io/badge/Spring%20Boot-Backend-6DB33F?logo=springboot&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white" />
  <img src="https://img.shields.io/badge/License-Academic-blue" />
</p>

---

## 📌 Présentation

**FixIt ENSA** est une application web de gestion des demandes de maintenance destinée à faciliter la déclaration, l'affectation et le suivi des incidents au sein d'un établissement d'enseignement.

La plateforme centralise les demandes et permet aux différents utilisateurs de suivre leur traitement depuis la déclaration du problème jusqu'à sa clôture.

## 🎯 Objectifs

- Centraliser les demandes de maintenance.
- Simplifier la déclaration des incidents.
- Faciliter l'affectation des interventions aux techniciens.
- Assurer le suivi de l'état des tickets.
- Sécuriser l'accès selon les rôles des utilisateurs.

## 👥 Profils utilisateurs

| Profil | Responsabilités |
|---|---|
| Administrateur | Administration et gestion globale de la plateforme |
| Technicien | Consultation et traitement des interventions |
| Étudiant | Déclaration et suivi des incidents |
| Enseignant | Déclaration et suivi des incidents |

## ✨ Fonctionnalités principales

- 🔐 Authentification et gestion des accès.
- 👤 Gestion des utilisateurs et des rôles.
- 📝 Déclaration des problèmes de maintenance.
- 🎫 Création et suivi des tickets.
- 🛠️ Affectation des tickets aux techniciens.
- 🔄 Mise à jour des statuts des interventions.
- 📊 Consultation des informations de suivi.

## 🏗️ Architecture technique

L'application repose sur une architecture en trois couches :

```text
                 UTILISATEURS
                       |
                       v
             FRONTEND - ANGULAR
          Components | Services | Routes
                       |
                HTTP / REST / JSON
                       |
                       v
             BACKEND - SPRING BOOT
          Spring Security | JWT
          Controllers | Services
          Repositories | JPA
                       |
                    JDBC
                       |
                       v
                BASE DE DONNÉES
                     MySQL
```

### Technologies utilisées

| Couche | Technologies |
|---|---|
| Frontend | Angular, TypeScript, Angular Material |
| Backend | Java 17, Spring Boot 3, Spring MVC |
| Persistance | Spring Data JPA, Hibernate |
| Sécurité | Spring Security, JWT |
| Base de données | MySQL |
| Documentation API | Swagger / OpenAPI |
| Gestion de versions | Git, GitHub |

## 📂 Structure du projet

```text
FixIt-ENSA/
│
├── backend/
│   ├── src/
│   ├── pom.xml
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

*La structure exacte peut varier selon l'organisation de ton projet.*

## ⚙️ Installation et lancement

### 1. Prérequis

Installer les outils suivants :

- Java JDK 17
- Maven
- Node.js et npm
- Angular CLI
- MySQL 8
- Git

### 2. Récupérer le projet

```bash
git clone https://github.com/TON-USERNAME/FixIt-ENSA.git
cd FixIt-ENSA
```

### 3. Configurer la base de données

Créer la base de données MySQL :

```sql
CREATE DATABASE fixit_ensa;
```

Configurer ensuite les paramètres de connexion MySQL dans le fichier de configuration du backend.

Ne pas publier les mots de passe ou les secrets dans GitHub.

### 4. Lancer le backend

Depuis le dossier backend :

```bash
mvn clean install
mvn spring-boot:run
```

Backend : `http://localhost:8080`

Documentation Swagger : `http://localhost:8080/swagger-ui/index.html`

### 5. Lancer le frontend

Depuis le dossier frontend :

```bash
npm install
npm start
```

Frontend : `http://localhost:4200`

## 🔐 Sécurité

La sécurité repose notamment sur :

- Spring Security pour la protection des ressources.
- JWT pour l'authentification.
- La gestion des autorisations selon les rôles.
- La protection des endpoints backend.
- La validation des données reçues.

## 🔄 Processus métier

1. L'utilisateur déclare un problème.
2. Un ticket de maintenance est créé.
3. Le ticket est affecté à un technicien.
4. Le technicien effectue l'intervention et actualise le statut.
5. Le ticket est suivi jusqu'à sa clôture.

## 🚀 Perspectives d'évolution

- Notifications en temps réel.
- Tableau de bord statistique avancé.
- Historique détaillé des interventions.
- Déploiement avec Docker.
- Automatisation du pipeline CI/CD.

## 👩‍💻 Projet académique

**Projet :** FixIt ENSA  
**Établissement :** École Nationale des Sciences Appliquées de Fès  
**Domaine :** Développement Web et JEE  
**Stack :** Angular · Spring Boot · MySQL

---

<p align="center">
  **FixIt ENSA — Simplifier la gestion de la maintenance.**
</p>
