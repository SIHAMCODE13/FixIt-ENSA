# FixIt ENSA — Gestion de la maintenance (ENSA Fès)

Application web de signalement et de suivi des problèmes de maintenance.

| Couche | Technologies |
|---|---|
| Backend | Java 17, Spring Boot 3.3, Spring Security + JWT (jjwt 0.12), Spring Data JPA, springdoc-openapi 2.6 |
| Frontend | Angular 18 (composants standalone), Angular Material 18, Chart.js 4 |
| Base de données | MySQL 8.x |

```
fixit-ensa/
├── database/     schema.sql + data.sql (données de démonstration)
├── backend/      projet Maven (à importer dans Spring Tools)
└── frontend/     projet Angular
```

## 1. Prérequis

JDK 17+, Maven 3.9+ (ou le Maven intégré à Spring Tools), MySQL 8.x, Node.js 20 LTS (ou 18.19+), `npm i -g @angular/cli@18`.

## 2. Base de données

```bash
mysql -u root -p < database/schema.sql     # recrée la base fixit_ensa (efface l'existante)
mysql -u root -p < database/data.sql       # comptes, référentiels et signalements de démonstration
```

Le schéma est géré par ces scripts (`spring.jpa.hibernate.ddl-auto=none`). Identifiants MySQL par défaut dans
`backend/src/main/resources/application.yml` : `root` / `root`. Pour les changer sans modifier le fichier :
variables d'environnement `DB_USERNAME`, `DB_PASSWORD` (et `JWT_SECRET`, `UPLOAD_DIR`).

## 3. Backend dans Spring Tools (Eclipse)

1. **File ▸ Import ▸ Maven ▸ Existing Maven Projects**.
2. *Root Directory* : le dossier `fixit-ensa/backend` ▸ **Finish** (attendre le téléchargement des dépendances).
3. Clic droit sur le projet ▸ **Run As ▸ Spring Boot App** (classe `ma.ensaf.fixit.FixItApplication`).
4. Si MySQL n'a pas le mot de passe `root` : **Run Configurations ▸ Environment**, ajouter `DB_PASSWORD`.

En ligne de commande : `cd backend && mvn spring-boot:run`.

- API : http://localhost:8080/api
- Swagger UI : http://localhost:8080/swagger-ui.html (bouton **Authorize** : coller le jeton JWT retourné par `/api/auth/login`)
- Les photos sont enregistrées dans `backend/uploads/`.

## 4. Frontend

```bash
cd frontend
npm install
npm start          # http://localhost:4200  (proxy /api -> http://localhost:8080)
```

## 5. Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| ADMIN | admin@ensaf.ac.ma | Admin@123 |
| TECHNICIAN | tech1@ensaf.ac.ma, tech2@…, tech3@… | Tech@123 |
| STUDENT (étudiant) | student1@ensaf.ac.ma, student2@…, student3@… | Student@123 |
| STUDENT (enseignant) | teacher1@ensaf.ac.ma | Student@123 |

## 6. Scénario de test complet (interface)

1. `student1` : **Nouveau signalement** (titre, description, catégorie, bâtiment, salle, photo) ▸ statut **Nouveau**.
2. `admin` : la cloche affiche la notification ▸ ouvrir le ticket ▸ **Affecter** à `tech1` ▸ statut **Affecté**.
3. `tech1` : **Mes interventions** ▸ **Démarrer** (En cours) ▸ **Marquer comme résolu** avec une note ▸ **Résolu**.
4. `student1` : ouvrir le ticket ▸ **Refuser** (motif obligatoire, retour **En cours**) ou **Valider** ▸ **Clôturé**.
5. Contrôles de permissions : `student2` ne voit pas le ticket de `student1` (403/redirection) ; `tech2` ne voit pas ceux de `tech1` ; seul `admin` accède à **Utilisateurs**.
6. Tableau de bord : KPI et graphiques (statut, évolution 6 mois, catégorie, bâtiment, priorité, charge des techniciens pour l'admin).

## 7. Tests rapides de l'API (curl)

```bash
TOKEN=$(curl -s -X POST localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@ensaf.ac.ma","password":"Admin@123"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')

curl -s -H "Authorization: Bearer $TOKEN" 'localhost:8080/api/tickets?status=NEW&page=0&size=5'
curl -s -H "Authorization: Bearer $TOKEN" localhost:8080/api/dashboard/stats
curl -s -o /dev/null -w '%{http_code}\n' localhost:8080/api/tickets            # 401 sans jeton
```

Création avec photo :
```bash
curl -s -X POST localhost:8080/api/tickets -H "Authorization: Bearer $TOKEN" \
  -F title='Test' -F description='Description' -F categoryId=1 -F buildingId=1 -F roomId=1 -F priority=HIGH \
  -F photo=@photo.jpg
```

## 8. Règles de gestion

| Action | ADMIN | TECHNICIAN | STUDENT (étudiant/enseignant) |
|---|:-:|:-:|:-:|
| Créer un signalement | ✓ | ✗ | ✓ |
| Voir les signalements | tous | ceux qui lui sont affectés | les siens |
| Affecter / réaffecter | ✓ | ✗ | ✗ |
| Démarrer / résoudre | ✗ | ✓ (ses tickets) | ✗ |
| Valider (CLOSED) ou refuser | ✓ | ✗ | ✓ (ses tickets) |
| Gérer comptes et référentiels | ✓ | ✗ | ✗ |

Workflow : `NEW → ASSIGNED → IN_PROGRESS → RESOLVED → CLOSED` ; un refus de validation ramène à `IN_PROGRESS`.
Toute transition invalide retourne `400`. Chaque transition est tracée dans `ticket_history` et notifie les personnes concernées.

## 9. Sécurité

JWT stateless (8 h), mots de passe BCrypt, CORS limité à `http://localhost:4200`, photos servies uniquement aux personnes
ayant accès au ticket (le front les charge avec le jeton), contrôle du type et de la signature des images, noms de fichiers générés (UUID).
**Avant toute mise en production** : définir `JWT_SECRET`, changer les mots de passe de démonstration, servir en HTTPS.
