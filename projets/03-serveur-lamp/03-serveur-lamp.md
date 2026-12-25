# Projet 03 — Installation et configuration d'un serveur Web LAMP

## 1. Présentation du projet

Ce projet consiste à installer et configurer un serveur Web basé sur une architecture LAMP.

LAMP désigne un ensemble de technologies permettant d'héberger des applications et des sites web dynamiques :

- Linux : système d'exploitation.
- Apache : serveur Web.
- MariaDB : système de gestion de bases de données.
- PHP : langage de programmation côté serveur.

L'objectif est de déployer un environnement web fonctionnel, de configurer une base de données et de vérifier l'accès à une application depuis un navigateur.

**Type de réalisation :** Travaux pratiques en laboratoire  
**Domaine :** Administration systèmes et services web  
**Niveau :** Intermédiaire

## 2. Objectifs techniques

- Installer un serveur Linux.
- Installer et configurer Apache.
- Installer MariaDB.
- Installer PHP et ses extensions.
- Configurer un hôte virtuel Apache.
- Créer une base de données.
- Connecter une application PHP à MariaDB.
- Vérifier le fonctionnement du serveur web.
- Appliquer les premières mesures de sécurisation.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Système d'exploitation | Ubuntu Server LTS |
| Virtualisation | VirtualBox ou VMware |
| Serveur Web | Apache2 |
| Base de données | MariaDB |
| Langage serveur | PHP |
| Administration | Terminal Linux |
| Test | Navigateur Web |
| Réseau | TCP/IP |

## 4. Architecture du laboratoire

Le laboratoire repose sur une machine virtuelle Ubuntu Server hébergeant les différents services LAMP.

Architecture logique :

```text
Poste client
     |
     | HTTP / HTTPS
     |
     v
Serveur Ubuntu
     |
     +---- Apache2
     |
     +---- PHP
     |
     +---- MariaDB
             |
             +---- Base de données application
```

Le poste client accède au serveur depuis un navigateur à l'aide de son adresse IP ou d'un nom DNS configuré.

## 5. Étapes de réalisation

### Étape 1 — Préparation du serveur

Mettre à jour le système :

```bash
sudo apt update
sudo apt upgrade -y
```

Vérifier l'adresse IP du serveur :

```bash
ip addr
```

Vérifier le nom de la machine :

```bash
hostnamectl
```

### Étape 2 — Installation d'Apache

Installer le serveur Web Apache :

```bash
sudo apt install apache2 -y
```

Démarrer le service et activer son lancement automatique :

```bash
sudo systemctl start apache2
sudo systemctl enable apache2
```

Vérifier son état :

```bash
sudo systemctl status apache2
```

Depuis un navigateur, accéder à :

```text
http://ADRESSE_IP_DU_SERVEUR
```

La page d'accueil d'Apache doit apparaître si le service fonctionne correctement et que le réseau autorise la connexion.

### Étape 3 — Installation de MariaDB

Installer le serveur de base de données :

```bash
sudo apt install mariadb-server -y
```

Activer le service :

```bash
sudo systemctl enable --now mariadb
```

Vérifier son fonctionnement :

```bash
sudo systemctl status mariadb
```

Lancer l'assistant de sécurisation :

```bash
sudo mariadb-secure-installation
```

Les options proposées dépendent de la version installée. Lire les questions avant de valider les changements.

### Étape 4 — Installation de PHP

Installer PHP et les extensions nécessaires :

```bash
sudo apt install php libapache2-mod-php php-mysql -y
```

Vérifier la version installée :

```bash
php -v
```

Redémarrer Apache :

```bash
sudo systemctl restart apache2
```

### Étape 5 — Création d'une page PHP de test

Créer un fichier de test :

```bash
sudo nano /var/www/html/info.php
```

Ajouter le contenu suivant :

```php
<?php
phpinfo();
?>
```

Enregistrer le fichier et accéder à l'adresse :

```text
http://ADRESSE_IP_DU_SERVEUR/info.php
```

La page d'informations PHP doit s'afficher.

**Important :** supprimer ce fichier après le test, car il expose des informations techniques sur le serveur.

```bash
sudo rm /var/www/html/info.php
```

### Étape 6 — Création d'une base de données

Ouvrir le terminal MariaDB :

```bash
sudo mariadb
```

Créer une base de données :

```sql
CREATE DATABASE portfolio;
```

Créer un utilisateur dédié à l'application :

```sql
CREATE USER 'webuser'@'localhost' IDENTIFIED BY 'Remplacer_Par_Un_Mot_De_Passe_Fort';
```

Accorder les droits nécessaires :

```sql
GRANT ALL PRIVILEGES ON portfolio.* TO 'webuser'@'localhost';

FLUSH PRIVILEGES;

EXIT;
```

Le mot de passe utilisé dans le laboratoire ne doit jamais être publié dans le dépôt GitHub.

### Étape 7 — Configuration d'un site Web

Créer un répertoire pour le site :

```bash
sudo mkdir -p /var/www/portfolio
```

Créer une page d'accueil :

```bash
sudo nano /var/www/portfolio/index.php
```

Ajouter le contenu :

```php
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Serveur Web LAMP</title>
</head>
<body>
    <h1>Bienvenue sur mon serveur LAMP</h1>
    <p>Le serveur Apache et PHP sont opérationnels.</p>
</body>
</html>
```

Configurer les permissions adaptées au serveur web.

### Étape 8 — Configuration d'un hôte virtuel Apache

Créer un fichier de configuration :

```bash
sudo nano /etc/apache2/sites-available/portfolio.conf
```

Ajouter :

```apache
<VirtualHost *:80>
    ServerName portfolio.local
    DocumentRoot /var/www/portfolio

    <Directory /var/www/portfolio>
        Options -Indexes
        AllowOverride None
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/portfolio-error.log
    CustomLog ${APACHE_LOG_DIR}/portfolio-access.log combined
</VirtualHost>
```

Activer le site :

```bash
sudo a2ensite portfolio.conf
```

Vérifier la configuration :

```bash
sudo apache2ctl configtest
```

Recharger Apache :

```bash
sudo systemctl reload apache2
```

Pour tester le nom `portfolio.local`, configurer sa résolution DNS ou ajouter une entrée dans le fichier hosts du poste client.

## 6. Tests et validation

Effectuer les vérifications suivantes :

- Apache est actif.
- MariaDB est actif.
- PHP est correctement installé.
- La page d'accueil du serveur est accessible.
- La page PHP de test fonctionne.
- La base de données `portfolio` existe.
- Le site virtuel Apache est correctement activé.
- Les journaux Apache enregistrent les requêtes.

Commandes utiles :

```bash
sudo systemctl status apache2
sudo systemctl status mariadb
sudo apache2ctl configtest
sudo tail -n 20 /var/log/apache2/portfolio-access.log
```

**Résultats obtenus :** À compléter après réalisation des tests.

## 7. Sécurisation et bonnes pratiques

- Utiliser des mots de passe robustes.
- Ne pas utiliser le compte root de MariaDB pour l'application.
- Limiter les droits accordés aux utilisateurs de la base de données.
- Supprimer les pages de diagnostic PHP après utilisation.
- Ne pas exposer directement MariaDB sur le réseau si cela n'est pas nécessaire.
- Configurer un pare-feu pour limiter les connexions entrantes.
- Prévoir HTTPS avec un certificat TLS.
- Effectuer des sauvegardes régulières de la base de données.
- Ne jamais publier de mots de passe ou de fichiers de configuration sensibles sur GitHub.

## 8. Difficultés rencontrées et solutions

À compléter pendant la réalisation.

Exemples de difficultés à documenter :

- Apache ne démarre pas.
- Le port 80 est déjà utilisé.
- La connexion à MariaDB échoue.
- PHP n'est pas interprété correctement.
- Le site virtuel Apache ne répond pas.
- Les permissions du répertoire web sont incorrectes.
- Le pare-feu bloque l'accès au serveur.

## 9. Compétences développées

- Installation et administration d'un serveur Linux.
- Déploiement d'un serveur Web Apache.
- Installation et configuration de MariaDB.
- Installation et utilisation de PHP.
- Configuration des hôtes virtuels Apache.
- Administration d'une base de données.
- Diagnostic des services web.
- Application des bonnes pratiques de sécurité.

## 10. Captures d'écran et preuves techniques

Ajouter les captures suivantes après réalisation :

- État du service Apache.
- État du service MariaDB.
- Version de PHP installée.
- Page d'accueil Apache dans un navigateur.
- Page de test PHP.
- Base de données créée dans MariaDB.
- Configuration de l'hôte virtuel.
- Page du site `portfolio.local`.
- Extraits des journaux Apache.

Masquer les mots de passe, adresses publiques et informations sensibles.

## 11. Bilan du projet

Ce projet permet de déployer une infrastructure web complète à partir d'un serveur Linux.

Il permet de comprendre le rôle de chaque composant LAMP, leur interaction et les principales opérations nécessaires à l'hébergement d'un site web dynamique.

**Statut :** En cours de réalisation.