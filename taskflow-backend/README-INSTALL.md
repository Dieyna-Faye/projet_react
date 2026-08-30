# Installation — TaskFlow Backend

C'est un vrai projet Laravel complet (squelette officiel + toute la logique
métier déjà intégrée : auth, rôles, projets, tâches, GitHub). Il ne manque
que le dossier `vendor/`, généré par Composer.

## Étapes (dans ce dossier)

1. Installer les dépendances :
   composer install

2. Copier le fichier d'environnement :
   cp .env.example .env
   (sous Windows : copy .env.example .env)

3. Créer la base de données (vide) dans MySQL, par exemple :
   CREATE DATABASE taskflow;
   Puis vérifie/adapte DB_DATABASE, DB_USERNAME, DB_PASSWORD dans .env
   (valeurs par défaut déjà prêtes pour Laragon : root, sans mot de passe).

4. Générer la clé d'application :
   php artisan key:generate

5. Migrer et peupler la base :
   php artisan migrate
   php artisan db:seed

6. Lancer le serveur :
   php artisan serve
   → API disponible sur http://localhost:8000

## Compte de test

   email: manager@taskflow.com
   mot de passe: ChangeMe123!
   (changement de mot de passe obligatoire à la 1ère connexion)

## Optionnel — intégration GitHub

Pour créer une branche à partir d'une tâche, ajoute un token personnel
GitHub dans GITHUB_TOKEN= (fichier .env), et renseigne github_repo
("owner/repo") sur le projet concerné.

## Tâche planifiée

La commande `php artisan tasks:release-overdue` libère automatiquement
les tâches dont le développeur assigné n'a pas commencé 1 jour après la
date de démarrage prévue. Elle est déjà programmée toutes les heures dans
routes/console.php — lance `php artisan schedule:work` en développement
pour qu'elle s'exécute automatiquement.
