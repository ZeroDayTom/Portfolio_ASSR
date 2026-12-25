# Projet 07 — Mise en place d'une solution de supervision avec Zabbix et SNMP

## 1. Présentation du projet

Ce projet consiste à déployer une solution centralisée de supervision informatique à l'aide de Zabbix.

Zabbix est une plateforme de supervision permettant de surveiller l'état des serveurs, des équipements réseau et des services informatiques.

La solution collecte différentes métriques telles que l'utilisation du processeur, la mémoire vive, l'espace disque, la disponibilité réseau et l'état des services.

L'objectif est de mettre en place une infrastructure de supervision permettant de détecter les anomalies, de visualiser les performances et de générer des alertes en cas d'incident.

**Type de réalisation :** Travaux pratiques en laboratoire  
**Domaine :** Administration systèmes et supervision  
**Solution :** Zabbix  
**Protocoles :** Agent Zabbix et SNMP  
**Niveau :** Intermédiaire

## 2. Objectifs techniques

- Comprendre le principe de la supervision informatique.
- Installer et configurer Zabbix Server.
- Déployer une interface Web de supervision.
- Configurer une base de données pour Zabbix.
- Installer et configurer l'agent Zabbix.
- Superviser un serveur Linux.
- Découvrir le protocole SNMP.
- Surveiller les ressources système.
- Créer des graphiques et des tableaux de bord.
- Configurer des seuils et des alertes.
- Analyser les événements et les incidents.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Système serveur | Ubuntu Server LTS |
| Supervision | Zabbix Server |
| Interface Web | Apache ou Nginx |
| Base de données | MariaDB |
| Collecte système | Zabbix Agent 2 |
| Supervision réseau | SNMP |
| Administration | Terminal Linux |
| Visualisation | Interface Web Zabbix |

Les versions des composants doivent être compatibles entre elles. Utiliser une version stable de Zabbix et suivre sa documentation d'installation.

## 4. Architecture du laboratoire

Le laboratoire comprend un serveur de supervision et plusieurs équipements surveillés.

### Plan d'adressage

| Équipement | Nom | Adresse IP |
|---|---|---|
| Serveur Zabbix | SRV-ZABBIX | 192.168.10.10 |
| Serveur Linux surveillé | SRV-LINUX01 | 192.168.10.20 |
| Poste client | PC-CLIENT01 | 192.168.10.30 |

### Architecture logique

```text
              Interface Web
                    |
                    |
              Serveur Zabbix
              192.168.10.10
                    |
          +---------+---------+
          |                   |
       Agent Zabbix          SNMP
          |                   |
          v                   v
      Serveur Linux       Equipement réseau
      192.168.10.20       192.168.10.X
```

La communication entre les équipements s'effectue à travers le réseau local.

## 5. Étapes de réalisation

### Étape 1 — Préparation du serveur

Mettre à jour Ubuntu Server :

```bash
sudo apt update
sudo apt upgrade -y
```

Vérifier l'adresse IP :

```bash
ip addr
```

Vérifier le nom de la machine :

```bash
hostnamectl
```

Préparer le serveur pour l'installation de Zabbix.

### Étape 2 — Installation de la base de données

Installer MariaDB :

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

Créer une base de données dédiée :

```bash
sudo mariadb
```

Exécuter les commandes SQL suivantes :

```sql
CREATE DATABASE zabbix CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;

CREATE USER 'zabbix'@'localhost' IDENTIFIED BY 'MOT_DE_PASSE_A_REMPLACER';

GRANT ALL PRIVILEGES ON zabbix.* TO 'zabbix'@'localhost';

FLUSH PRIVILEGES;

EXIT;
```

Remplacer le mot de passe fictif par un mot de passe robuste. Ne jamais le publier sur GitHub.

### Étape 3 — Installation de Zabbix Server

L'installation dépend de la version de Zabbix et de la version d'Ubuntu.

Consulter la documentation officielle de Zabbix pour sélectionner le dépôt correspondant au système et à la version souhaitée :

https://www.zabbix.com/download

Sélectionner notamment :

- La version stable de Zabbix.
- Ubuntu Server.
- La version de MariaDB.
- Le serveur Web choisi.
- Les composants Zabbix Server, Frontend et Agent.

Installer les paquets indiqués par la documentation officielle.

Exemple de composants à installer :

```bash
sudo apt install zabbix-server-mysql zabbix-frontend-php zabbix-apache-conf zabbix-sql-scripts zabbix-agent2 -y
```

Les noms et la disponibilité des paquets peuvent varier selon le dépôt configuré.

### Étape 4 — Importation de la structure de la base de données

Importer le schéma initial fourni par le paquet Zabbix.

Exemple :

```bash
zcat /usr/share/zabbix-sql-scripts/mysql/server.sql.gz | mysql --default-character-set=utf8mb4 -uzabbix -p zabbix
```

Saisir le mot de passe de la base de données lorsque cela est demandé.

Vérifier que les tables ont été créées :

```bash
sudo mariadb -e "SHOW TABLES FROM zabbix;"
```

### Étape 5 — Configuration de Zabbix Server

Modifier le fichier de configuration :

```bash
sudo nano /etc/zabbix/zabbix_server.conf
```

Configurer les paramètres de connexion à la base :

```text
DBName=zabbix
DBUser=zabbix
DBPassword=MOT_DE_PASSE_A_REMPLACER
```

Enregistrer le fichier et protéger son accès.

Démarrer les services :

```bash
sudo systemctl enable --now zabbix-server
sudo systemctl enable --now apache2
sudo systemctl enable --now zabbix-agent2
```

Vérifier les services :

```bash
sudo systemctl status zabbix-server
sudo systemctl status apache2
sudo systemctl status zabbix-agent2
```

### Étape 6 — Configuration de l'interface Web

Depuis un navigateur, accéder à :

```text
http://192.168.10.10/zabbix
```

Suivre l'assistant d'installation :

1. Vérifier les prérequis PHP.
2. Configurer la connexion à MariaDB.
3. Définir les informations du serveur Zabbix.
4. Vérifier le fuseau horaire.
5. Finaliser l'installation.
6. Se connecter à l'interface.

Modifier le mot de passe du compte administrateur initial après la première connexion.

### Étape 7 — Installation de l'agent sur le serveur surveillé

Sur le serveur Linux à superviser :

```bash
sudo apt update
sudo apt install zabbix-agent2 -y
```

Modifier le fichier de configuration :

```bash
sudo nano /etc/zabbix/zabbix_agent2.conf
```

Configurer les paramètres principaux :

```text
Server=192.168.10.10
ServerActive=192.168.10.10
Hostname=SRV-LINUX01
```

Le nom `Hostname` doit correspondre au nom déclaré dans l'interface Zabbix.

Démarrer l'agent :

```bash
sudo systemctl enable --now zabbix-agent2
```

Vérifier son état :

```bash
sudo systemctl status zabbix-agent2
```

### Étape 8 — Ajout de l'hôte dans Zabbix

Depuis l'interface Web :

1. Ouvrir la rubrique Data collection ou Configuration selon la version.
2. Accéder à Hosts.
3. Ajouter un nouvel hôte.
4. Saisir `SRV-LINUX01`.
5. Ajouter une interface Agent avec l'adresse `192.168.10.20`.
6. Associer un modèle Linux adapté à Zabbix Agent 2.
7. Enregistrer la configuration.

Vérifier que l'hôte devient disponible dans la liste des équipements supervisés.

### Étape 9 — Découverte du protocole SNMP

SNMP permet de récupérer des informations de supervision sur des équipements réseau.

Installer les outils SNMP :

```bash
sudo apt install snmp snmpd -y
```

Vérifier la disponibilité des commandes :

```bash
snmpwalk --version
```

Dans le laboratoire, configurer SNMP sur un équipement compatible.

Privilégier SNMPv3 lorsque l'équipement le permet, afin de bénéficier de mécanismes d'authentification et de confidentialité.

Tester la communication SNMPv3 avec les paramètres réellement configurés :

```bash
snmpwalk -v3 -l authPriv -u UTILISATEUR_SNMP -a SHA -A MOT_DE_PASSE_AUTH -x AES -X MOT_DE_PASSE_PRIV IP_EQUIPEMENT sysDescr.0
```

Les paramètres cryptographiques disponibles dépendent de l'agent et de l'équipement.

Ne pas publier les identifiants SNMP dans le dépôt GitHub.

### Étape 10 — Création de tableaux de bord et d'alertes

Depuis l'interface Zabbix :

- Ajouter des graphiques d'utilisation CPU.
- Surveiller l'utilisation de la mémoire.
- Surveiller l'espace disque.
- Afficher la disponibilité des équipements.
- Créer des déclencheurs (triggers).
- Configurer des seuils d'alerte.
- Créer un tableau de bord de supervision.

Exemples de situations à surveiller :

- Utilisation CPU anormalement élevée.
- Espace disque presque saturé.
- Serveur indisponible.
- Agent Zabbix inaccessible.
- Service important arrêté.

### Étape 11 — Consultation des journaux

Consulter les journaux du serveur Zabbix :

```bash
sudo tail -f /var/log/zabbix/zabbix_server.log
```

Consulter les journaux de l'agent :

```bash
sudo journalctl -u zabbix-agent2
```

Consulter les journaux Apache :

```bash
sudo tail -f /var/log/apache2/error.log
```

Ces informations permettent d'identifier les erreurs de configuration et les problèmes de communication.

## 6. Tests et validation

Effectuer les vérifications suivantes :

- Zabbix Server est actif.
- L'interface Web est accessible.
- La base de données Zabbix fonctionne.
- L'agent Zabbix est actif sur le serveur surveillé.
- L'hôte apparaît dans l'interface de supervision.
- Les métriques CPU et mémoire sont collectées.
- Les informations relatives au stockage sont disponibles.
- Les données SNMP sont récupérées lorsque l'équipement est configuré.
- Les graphiques affichent les métriques collectées.
- Les alertes sont générées lorsque les conditions définies sont réunies.

**Résultats obtenus :** À compléter après réalisation des tests.

## 7. Sécurité et bonnes pratiques

- Utiliser des mots de passe robustes.
- Limiter l'accès à l'interface Web.
- Protéger les identifiants de la base de données.
- Utiliser SNMPv3 plutôt que SNMPv1 ou SNMPv2c lorsque cela est possible.
- Ne pas exposer les services de supervision directement à Internet.
- Restreindre les ports réseau aux équipements autorisés.
- Mettre en place HTTPS pour l'interface Web.
- Maintenir Zabbix et ses agents à jour.
- Sauvegarder régulièrement la base de données.
- Ne jamais publier les identifiants ou secrets de supervision.

## 8. Difficultés rencontrées et solutions

À compléter pendant la réalisation.

Exemples de difficultés à documenter :

- Le serveur Zabbix ne démarre pas.
- La connexion à MariaDB échoue.
- L'interface Web est inaccessible.
- L'agent Zabbix ne communique pas avec le serveur.
- L'hôte apparaît comme indisponible.
- Les métriques ne remontent pas.
- Une configuration SNMP est incorrecte.
- Les alertes ne se déclenchent pas.

## 9. Compétences développées

- Installation d'une solution de supervision.
- Administration de Zabbix Server.
- Configuration d'une base de données MariaDB.
- Déploiement d'agents de supervision.
- Surveillance des ressources système.
- Utilisation du protocole SNMP.
- Création de tableaux de bord.
- Configuration de seuils et d'alertes.
- Analyse des journaux.
- Diagnostic des incidents informatiques.

## 10. Captures d'écran et preuves techniques

Ajouter les captures suivantes après réalisation :

- Tableau de bord principal de Zabbix.
- État du service Zabbix Server.
- Base de données Zabbix créée.
- Configuration de l'agent Zabbix.
- Hôte Linux ajouté dans Zabbix.
- Graphique d'utilisation CPU.
- Graphique d'utilisation mémoire.
- Surveillance de l'espace disque.
- Résultat d'une requête SNMP.
- Exemple d'alerte déclenchée.

Masquer les adresses publiques, mots de passe et informations sensibles.

## 11. Bilan du projet

Ce projet permet de déployer une infrastructure de supervision centralisée afin de surveiller la disponibilité et les performances des équipements informatiques.

L'utilisation de Zabbix, de ses agents et du protocole SNMP permet de collecter des informations techniques et de détecter les anomalies avant qu'elles ne deviennent des incidents importants.

Cette solution constitue un outil essentiel pour assurer le suivi et la maintenance d'une infrastructure informatique.

**Statut :** En cours de réalisation.