-- FixIt ENSA : données de démonstration (comptes, référentiels, tickets, historique, notifications)
-- Mots de passe : Admin@123 (admin), Tech@123 (techniciens), Student@123 (étudiants/enseignants). Hachés en BCrypt.
USE fixit_ensa;
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE notifications;
TRUNCATE TABLE ticket_history;
TRUNCATE TABLE tickets;
TRUNCATE TABLE rooms;
TRUNCATE TABLE buildings;
TRUNCATE TABLE categories;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO users (id, full_name, email, password, role, profile_type, phone, active, created_at) VALUES
(1,'Administrateur ENSAF','admin@ensaf.ac.ma','$2b$10$9xn5WmPTEItLA0/I/aHMu..SqcLBjHm7/lhghRP1u2b9TOiMGf3xq','ADMIN','STAFF','0535600001',TRUE,DATE_SUB(NOW(6), INTERVAL 150 DAY)),
(2,'Karim Benali','tech1@ensaf.ac.ma','$2b$10$MdUPqkax5/UWgvbf35eX1e0ykUOBOYbqquS34by/QeUwRQ1OAqpk2','TECHNICIAN','STAFF','0661000002',TRUE,DATE_SUB(NOW(6), INTERVAL 150 DAY)),
(3,'Salma Idrissi','tech2@ensaf.ac.ma','$2b$10$MdUPqkax5/UWgvbf35eX1e0ykUOBOYbqquS34by/QeUwRQ1OAqpk2','TECHNICIAN','STAFF','0661000003',TRUE,DATE_SUB(NOW(6), INTERVAL 150 DAY)),
(4,'Youssef El Fassi','tech3@ensaf.ac.ma','$2b$10$MdUPqkax5/UWgvbf35eX1e0ykUOBOYbqquS34by/QeUwRQ1OAqpk2','TECHNICIAN','STAFF','0661000004',TRUE,DATE_SUB(NOW(6), INTERVAL 150 DAY)),
(5,'Amine Alaoui','student1@ensaf.ac.ma','$2b$10$OCzlp/E/NJ1D5r0JH52jgeQT2kw3rUJ3VFxOAicskw1e8llTHYm7C','STUDENT','STUDENT','0662000005',TRUE,DATE_SUB(NOW(6), INTERVAL 150 DAY)),
(6,'Khadija Bennani','student2@ensaf.ac.ma','$2b$10$OCzlp/E/NJ1D5r0JH52jgeQT2kw3rUJ3VFxOAicskw1e8llTHYm7C','STUDENT','STUDENT',NULL,TRUE,DATE_SUB(NOW(6), INTERVAL 150 DAY)),
(7,'Pr. Omar Tazi','teacher1@ensaf.ac.ma','$2b$10$OCzlp/E/NJ1D5r0JH52jgeQT2kw3rUJ3VFxOAicskw1e8llTHYm7C','STUDENT','TEACHER','0663000007',TRUE,DATE_SUB(NOW(6), INTERVAL 150 DAY)),
(8,'Meryem Lahlou','student3@ensaf.ac.ma','$2b$10$OCzlp/E/NJ1D5r0JH52jgeQT2kw3rUJ3VFxOAicskw1e8llTHYm7C','STUDENT','STUDENT',NULL,TRUE,DATE_SUB(NOW(6), INTERVAL 150 DAY));

INSERT INTO categories (id, name, description) VALUES
(1,'Électricité','Prises, câblage, disjoncteurs'),
(2,'Éclairage','Lampes, néons, projecteurs'),
(3,'Plomberie','Fuites, sanitaires, robinets'),
(4,'Climatisation / Chauffage','Climatiseurs, radiateurs, ventilation'),
(5,'Mobilier','Tables, chaises, tableaux'),
(6,'Informatique / Réseau','Postes, vidéoprojecteurs, Wi-Fi'),
(7,'Menuiserie / Serrurerie','Portes, fenêtres, serrures'),
(8,'Propreté','Nettoyage et hygiène'),
(9,'Autre',NULL);

INSERT INTO buildings (id, name) VALUES
(1,'Bloc A'),
(2,'Bloc B'),
(3,'Amphithéâtres'),
(4,'Laboratoires'),
(5,'Bibliothèque'),
(6,'Bloc administratif');

INSERT INTO rooms (id, name, building_id) VALUES
(1,'A101',1),
(2,'A102',1),
(3,'A103',1),
(4,'A201',1),
(5,'A202',1),
(6,'Couloir RDC',1),
(7,'B101',2),
(8,'B102',2),
(9,'B201',2),
(10,'B202',2),
(11,'Sanitaires étage 1',2),
(12,'Amphi 1',3),
(13,'Amphi 2',3),
(14,'Amphi 3',3),
(15,'Labo Informatique 1',4),
(16,'Labo Informatique 2',4),
(17,'Labo Électronique',4),
(18,'Labo Physique',4),
(19,'Salle de lecture',5),
(20,'Salle de travail en groupe',5),
(21,'Secrétariat',6),
(22,'Bureau de la direction',6),
(23,'Salle de réunion',6);

INSERT INTO tickets (id, title, description, status, priority, category_id, building_id, room_id, reporter_id, assigned_to_id, photo_path, resolution_note, validation_comment, created_at, updated_at, assigned_at, resolved_at, closed_at) VALUES
(1,'Prise électrique défectueuse','La prise murale près de la fenêtre ne délivre plus de courant, impossible de brancher les ordinateurs.','CLOSED','HIGH',1,1,2,5,2,NULL,'Prise remplacée et circuit contrôlé.','Parfait, merci.',DATE_SUB(NOW(6), INTERVAL 184410 MINUTE),DATE_SUB(NOW(6), INTERVAL 181410 MINUTE),DATE_SUB(NOW(6), INTERVAL 184230 MINUTE),DATE_SUB(NOW(6), INTERVAL 182610 MINUTE),DATE_SUB(NOW(6), INTERVAL 181410 MINUTE)),
(2,'Fuite d''eau dans les sanitaires','Le lavabo fuit en continu et le sol est mouillé.','CLOSED','HIGH',3,2,11,6,3,NULL,'Siphon et joint remplacés.',NULL,DATE_SUB(NOW(6), INTERVAL 161370 MINUTE),DATE_SUB(NOW(6), INTERVAL 159690 MINUTE),DATE_SUB(NOW(6), INTERVAL 161250 MINUTE),DATE_SUB(NOW(6), INTERVAL 160170 MINUTE),DATE_SUB(NOW(6), INTERVAL 159690 MINUTE)),
(3,'Néon clignotant','Le néon central clignote toute la journée, très gênant pendant les cours.','CLOSED','MEDIUM',2,1,4,7,2,NULL,'Starter et néon remplacés.','Résolu.',DATE_SUB(NOW(6), INTERVAL 138330 MINUTE),DATE_SUB(NOW(6), INTERVAL 135210 MINUTE),DATE_SUB(NOW(6), INTERVAL 138030 MINUTE),DATE_SUB(NOW(6), INTERVAL 136650 MINUTE),DATE_SUB(NOW(6), INTERVAL 135210 MINUTE)),
(4,'Climatiseur en panne','Le climatiseur ne démarre plus, la salle est très chaude.','CLOSED','URGENT',4,3,13,7,4,NULL,'Condensateur remplacé, gaz rechargé.','Salle à nouveau confortable.',DATE_SUB(NOW(6), INTERVAL 121050 MINUTE),DATE_SUB(NOW(6), INTERVAL 116730 MINUTE),DATE_SUB(NOW(6), INTERVAL 120990 MINUTE),DATE_SUB(NOW(6), INTERVAL 118170 MINUTE),DATE_SUB(NOW(6), INTERVAL 116730 MINUTE)),
(5,'Chaise cassée','Deux chaises ont le pied cassé au fond de la salle.','CLOSED','LOW',5,2,8,8,3,NULL,'Chaises réparées.',NULL,DATE_SUB(NOW(6), INTERVAL 100890 MINUTE),DATE_SUB(NOW(6), INTERVAL 95490 MINUTE),DATE_SUB(NOW(6), INTERVAL 99450 MINUTE),DATE_SUB(NOW(6), INTERVAL 97290 MINUTE),DATE_SUB(NOW(6), INTERVAL 95490 MINUTE)),
(6,'Vidéoprojecteur sans image','Le vidéoprojecteur s''allume mais n''affiche rien, câble HDMI testé.','CLOSED','HIGH',6,3,12,7,2,NULL,'Lampe remplacée.','Merci pour la rapidité.',DATE_SUB(NOW(6), INTERVAL 79290 MINUTE),DATE_SUB(NOW(6), INTERVAL 77490 MINUTE),DATE_SUB(NOW(6), INTERVAL 79170 MINUTE),DATE_SUB(NOW(6), INTERVAL 78690 MINUTE),DATE_SUB(NOW(6), INTERVAL 77490 MINUTE)),
(7,'Porte qui ne ferme plus','La serrure de la porte est bloquée, la salle ne peut pas être verrouillée.','CLOSED','MEDIUM',7,6,21,1,4,NULL,'Serrure remplacée, deux clés remises.',NULL,DATE_SUB(NOW(6), INTERVAL 60570 MINUTE),DATE_SUB(NOW(6), INTERVAL 58170 MINUTE),DATE_SUB(NOW(6), INTERVAL 60330 MINUTE),DATE_SUB(NOW(6), INTERVAL 59010 MINUTE),DATE_SUB(NOW(6), INTERVAL 58170 MINUTE)),
(8,'Wi-Fi instable en bibliothèque','La connexion coupe toutes les quelques minutes dans la salle de lecture.','RESOLVED','HIGH',6,5,19,5,2,NULL,'Point d''accès redémarré et firmware mis à jour.',NULL,DATE_SUB(NOW(6), INTERVAL 13050 MINUTE),DATE_SUB(NOW(6), INTERVAL 11490 MINUTE),DATE_SUB(NOW(6), INTERVAL 12930 MINUTE),DATE_SUB(NOW(6), INTERVAL 11490 MINUTE),NULL),
(9,'Fuite au plafond','Des gouttes tombent du plafond quand il pleut, près du tableau.','RESOLVED','URGENT',3,1,3,6,3,NULL,'Étanchéité de la gaine reprise.',NULL,DATE_SUB(NOW(6), INTERVAL 8730 MINUTE),DATE_SUB(NOW(6), INTERVAL 7410 MINUTE),DATE_SUB(NOW(6), INTERVAL 8670 MINUTE),DATE_SUB(NOW(6), INTERVAL 7410 MINUTE),NULL),
(10,'Projecteur grillé','L''ampoule du projecteur du labo est grillée.','IN_PROGRESS','MEDIUM',2,4,17,7,2,NULL,NULL,NULL,DATE_SUB(NOW(6), INTERVAL 7290 MINUTE),DATE_SUB(NOW(6), INTERVAL 5730 MINUTE),DATE_SUB(NOW(6), INTERVAL 7110 MINUTE),NULL,NULL),
(11,'Prises du labo hors service','Quatre prises sur six ne fonctionnent plus sur la paillasse centrale.','IN_PROGRESS','URGENT',1,4,15,5,4,NULL,NULL,'Le problème persiste sur deux prises.',DATE_SUB(NOW(6), INTERVAL 5850 MINUTE),DATE_SUB(NOW(6), INTERVAL 5310 MINUTE),DATE_SUB(NOW(6), INTERVAL 5730 MINUTE),NULL,NULL),
(12,'Radiateur froid','Le radiateur ne chauffe pas, la salle est glaciale le matin.','ASSIGNED','MEDIUM',4,1,5,8,3,NULL,NULL,NULL,DATE_SUB(NOW(6), INTERVAL 4410 MINUTE),DATE_SUB(NOW(6), INTERVAL 4170 MINUTE),DATE_SUB(NOW(6), INTERVAL 4170 MINUTE),NULL,NULL),
(13,'Table instable','Une table de travail en groupe bascule, un pied est desserré.','ASSIGNED','LOW',5,5,20,6,2,NULL,NULL,NULL,DATE_SUB(NOW(6), INTERVAL 2970 MINUTE),DATE_SUB(NOW(6), INTERVAL 2610 MINUTE),DATE_SUB(NOW(6), INTERVAL 2610 MINUTE),NULL,NULL),
(14,'Poste informatique ne démarre pas','Le poste n°7 reste sur un écran noir au démarrage.','NEW','HIGH',6,4,16,5,NULL,NULL,NULL,NULL,DATE_SUB(NOW(6), INTERVAL 1530 MINUTE),DATE_SUB(NOW(6), INTERVAL 1530 MINUTE),NULL,NULL,NULL),
(15,'Vitre fissurée','Une vitre de la fenêtre est fissurée, risque de chute de verre.','NEW','URGENT',7,2,9,8,NULL,NULL,NULL,NULL,DATE_SUB(NOW(6), INTERVAL 1530 MINUTE),DATE_SUB(NOW(6), INTERVAL 1530 MINUTE),NULL,NULL,NULL),
(16,'Poubelles débordantes dans le couloir','Les poubelles du couloir ne sont plus vidées depuis plusieurs jours.','NEW','LOW',8,1,6,7,NULL,NULL,NULL,NULL,DATE_SUB(NOW(6), INTERVAL 90 MINUTE),DATE_SUB(NOW(6), INTERVAL 90 MINUTE),NULL,NULL,NULL);

INSERT INTO ticket_history (ticket_id, actor_id, from_status, to_status, comment, created_at) VALUES
(1,5,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 184410 MINUTE)),
(1,1,'NEW','ASSIGNED','Affecté à Karim Benali',DATE_SUB(NOW(6), INTERVAL 184230 MINUTE)),
(1,2,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 184050 MINUTE)),
(1,2,'IN_PROGRESS','RESOLVED','Prise remplacée et circuit contrôlé.',DATE_SUB(NOW(6), INTERVAL 182610 MINUTE)),
(1,5,'RESOLVED','CLOSED','Réparation validée : Parfait, merci.',DATE_SUB(NOW(6), INTERVAL 181410 MINUTE)),
(2,6,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 161370 MINUTE)),
(2,1,'NEW','ASSIGNED','Affecté à Salma Idrissi',DATE_SUB(NOW(6), INTERVAL 161250 MINUTE)),
(2,3,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 161070 MINUTE)),
(2,3,'IN_PROGRESS','RESOLVED','Siphon et joint remplacés.',DATE_SUB(NOW(6), INTERVAL 160170 MINUTE)),
(2,6,'RESOLVED','CLOSED','Réparation validée',DATE_SUB(NOW(6), INTERVAL 159690 MINUTE)),
(3,7,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 138330 MINUTE)),
(3,1,'NEW','ASSIGNED','Affecté à Karim Benali',DATE_SUB(NOW(6), INTERVAL 138030 MINUTE)),
(3,2,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 136890 MINUTE)),
(3,2,'IN_PROGRESS','RESOLVED','Starter et néon remplacés.',DATE_SUB(NOW(6), INTERVAL 136650 MINUTE)),
(3,7,'RESOLVED','CLOSED','Réparation validée : Résolu.',DATE_SUB(NOW(6), INTERVAL 135210 MINUTE)),
(4,7,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 121050 MINUTE)),
(4,1,'NEW','ASSIGNED','Affecté à Youssef El Fassi',DATE_SUB(NOW(6), INTERVAL 120990 MINUTE)),
(4,4,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 120810 MINUTE)),
(4,4,'IN_PROGRESS','RESOLVED','Condensateur remplacé, gaz rechargé.',DATE_SUB(NOW(6), INTERVAL 118170 MINUTE)),
(4,7,'RESOLVED','CLOSED','Réparation validée : Salle à nouveau confortable.',DATE_SUB(NOW(6), INTERVAL 116730 MINUTE)),
(5,8,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 100890 MINUTE)),
(5,1,'NEW','ASSIGNED','Affecté à Salma Idrissi',DATE_SUB(NOW(6), INTERVAL 99450 MINUTE)),
(5,3,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 98010 MINUTE)),
(5,3,'IN_PROGRESS','RESOLVED','Chaises réparées.',DATE_SUB(NOW(6), INTERVAL 97290 MINUTE)),
(5,8,'RESOLVED','CLOSED','Réparation validée',DATE_SUB(NOW(6), INTERVAL 95490 MINUTE)),
(6,7,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 79290 MINUTE)),
(6,1,'NEW','ASSIGNED','Affecté à Karim Benali',DATE_SUB(NOW(6), INTERVAL 79170 MINUTE)),
(6,2,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 79110 MINUTE)),
(6,2,'IN_PROGRESS','RESOLVED','Lampe remplacée.',DATE_SUB(NOW(6), INTERVAL 78690 MINUTE)),
(6,7,'RESOLVED','CLOSED','Réparation validée : Merci pour la rapidité.',DATE_SUB(NOW(6), INTERVAL 77490 MINUTE)),
(7,1,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 60570 MINUTE)),
(7,1,'NEW','ASSIGNED','Affecté à Youssef El Fassi',DATE_SUB(NOW(6), INTERVAL 60330 MINUTE)),
(7,4,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 60090 MINUTE)),
(7,4,'IN_PROGRESS','RESOLVED','Serrure remplacée, deux clés remises.',DATE_SUB(NOW(6), INTERVAL 59010 MINUTE)),
(7,1,'RESOLVED','CLOSED','Réparation validée',DATE_SUB(NOW(6), INTERVAL 58170 MINUTE)),
(8,5,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 13050 MINUTE)),
(8,1,'NEW','ASSIGNED','Affecté à Karim Benali',DATE_SUB(NOW(6), INTERVAL 12930 MINUTE)),
(8,2,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 12750 MINUTE)),
(8,2,'IN_PROGRESS','RESOLVED','Point d''accès redémarré et firmware mis à jour.',DATE_SUB(NOW(6), INTERVAL 11490 MINUTE)),
(9,6,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 8730 MINUTE)),
(9,1,'NEW','ASSIGNED','Affecté à Salma Idrissi',DATE_SUB(NOW(6), INTERVAL 8670 MINUTE)),
(9,3,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 8550 MINUTE)),
(9,3,'IN_PROGRESS','RESOLVED','Étanchéité de la gaine reprise.',DATE_SUB(NOW(6), INTERVAL 7410 MINUTE)),
(10,7,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 7290 MINUTE)),
(10,1,'NEW','ASSIGNED','Affecté à Karim Benali',DATE_SUB(NOW(6), INTERVAL 7110 MINUTE)),
(10,2,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 5730 MINUTE)),
(11,5,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 5850 MINUTE)),
(11,1,'NEW','ASSIGNED','Affecté à Youssef El Fassi',DATE_SUB(NOW(6), INTERVAL 5730 MINUTE)),
(11,4,'ASSIGNED','IN_PROGRESS','Intervention démarrée',DATE_SUB(NOW(6), INTERVAL 5550 MINUTE)),
(11,4,'IN_PROGRESS','RESOLVED','Prises remplacées',DATE_SUB(NOW(6), INTERVAL 5370 MINUTE)),
(11,5,'RESOLVED','IN_PROGRESS','Réparation refusée : Le problème persiste sur deux prises.',DATE_SUB(NOW(6), INTERVAL 5310 MINUTE)),
(12,8,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 4410 MINUTE)),
(12,1,'NEW','ASSIGNED','Affecté à Salma Idrissi',DATE_SUB(NOW(6), INTERVAL 4170 MINUTE)),
(13,6,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 2970 MINUTE)),
(13,1,'NEW','ASSIGNED','Affecté à Karim Benali',DATE_SUB(NOW(6), INTERVAL 2610 MINUTE)),
(14,5,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 1530 MINUTE)),
(15,8,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 1530 MINUTE)),
(16,7,NULL,'NEW','Signalement créé',DATE_SUB(NOW(6), INTERVAL 90 MINUTE));

INSERT INTO notifications (user_id, ticket_id, message, is_read, created_at) VALUES
(2,6,'Réparation validée pour le signalement #6',TRUE,DATE_SUB(NOW(6), INTERVAL 77490 MINUTE)),
(4,7,'Réparation validée pour le signalement #7',TRUE,DATE_SUB(NOW(6), INTERVAL 58170 MINUTE)),
(5,8,'Signalement #8 : réparation effectuée, merci de la valider',FALSE,DATE_SUB(NOW(6), INTERVAL 11490 MINUTE)),
(6,9,'Signalement #9 : réparation effectuée, merci de la valider',FALSE,DATE_SUB(NOW(6), INTERVAL 7410 MINUTE)),
(7,10,'L’intervention sur votre signalement #10 a démarré',FALSE,DATE_SUB(NOW(6), INTERVAL 5730 MINUTE)),
(5,11,'L’intervention sur votre signalement #11 a démarré',FALSE,DATE_SUB(NOW(6), INTERVAL 5550 MINUTE)),
(3,12,'Le signalement #12 vous a été affecté : Radiateur froid',FALSE,DATE_SUB(NOW(6), INTERVAL 4170 MINUTE)),
(2,13,'Le signalement #13 vous a été affecté : Table instable',FALSE,DATE_SUB(NOW(6), INTERVAL 2610 MINUTE)),
(1,14,'Nouveau signalement #14 : Poste informatique ne démarre pas',FALSE,DATE_SUB(NOW(6), INTERVAL 1530 MINUTE)),
(1,15,'Nouveau signalement #15 : Vitre fissurée',FALSE,DATE_SUB(NOW(6), INTERVAL 1530 MINUTE)),
(1,16,'Nouveau signalement #16 : Poubelles débordantes dans le couloir',FALSE,DATE_SUB(NOW(6), INTERVAL 90 MINUTE));
