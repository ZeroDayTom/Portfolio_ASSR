# Projet 01 — Administration Linux et automatisation Bash

## 1. Présentation du projet

Ce projet consiste à mettre en place et administrer un serveur Linux dans un environnement de laboratoire virtuel.

L'objectif est de découvrir et de mettre en pratique les principales tâches d'administration système : gestion des utilisateurs, gestion des permissions, administration des services, planification des tâches et automatisation avec des scripts Bash.

**Type de réalisation :** Travaux pratiques en laboratoire  
**Domaine :** Administration systèmes  
**Système d'exploitation :** Ubuntu Server LTS  
**Niveau :** Intermédiaire

## 2. Objectifs techniques

- Installer et configurer un serveur Ubuntu.
- Comprendre l'organisation du système de fichiers Linux.
- Créer et gérer des utilisateurs et des groupes.
- Administrer les droits d'accès aux fichiers et répertoires.
- Installer et gérer des services système.
- Planifier des tâches avec Cron.
- Écrire des scripts Bash pour automatiser certaines opérations.
- Consulter et analyser les journaux système.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Système | Ubuntu Server LTS |
| Virtualisation | VirtualBox ou VMware |
| Administration | Terminal Linux |
| Scripting | Bash |
| Planification | Cron |
| Gestion des services | systemd |
| Connexion distante | SSH |

## 4. Architecture du laboratoire

Le laboratoire repose sur une machine virtuelle Ubuntu Server.

La machine dispose :
- D'une adresse IP configurée.
- D'un compte administrateur avec les droits sudo.
- D'un accès SSH pour l'administration distante.
- D'un espace de stockage destiné aux fichiers de travail et aux sauvegardes.

## 5. Étapes de réalisation

### Étape 1 — Installation du serveur Linux

- Télécharger l'image ISO Ubuntu Server.
- Créer une machine virtuelle.
- Installer le système d'exploitation.
- Configurer le nom de la machine.
- Configurer le réseau.
- Mettre à jour les paquets.

Commandes utilisées :

```bash
sudo apt update
sudo apt upgrade -y
hostnamectl
ip addr
```

### Étape 2 — Gestion des utilisateurs et groupes

Créer un utilisateur dédié à l'administration et un groupe de travail.

```bash
sudo adduser technicien
sudo groupadd administrateurs
sudo usermod -aG administrateurs technicien
```

Vérifier les groupes :

```bash
groups technicien
```

### Étape 3 — Gestion des permissions

Créer un répertoire de travail et configurer ses permissions.

```bash
sudo mkdir -p /srv/projets
sudo chown root:administrateurs /srv/projets
sudo chmod 770 /srv/projets
ls -ld /srv/projets
```

### Étape 4 — Gestion des services

Installer et vérifier le service SSH.

```bash
sudo apt install openssh-server -y
sudo systemctl status ssh
sudo systemctl enable ssh
```

### Étape 5 — Planification des tâches

Créer un script de maintenance puis planifier son exécution avec Cron.

Exemple de consultation de la configuration Cron :

```bash
crontab -e
```

Exemple de planification quotidienne à 2 heures :

```cron
0 2 * * * /usr/local/bin/maintenance.sh
```

### Étape 6 — Automatisation avec Bash

Créer un script permettant de vérifier l'état du serveur.

Exemple :

```bash
#!/bin/bash

echo "===== ETAT DU SERVEUR ====="
echo "Nom de la machine : $(hostname)"
echo "Date : $(date)"
echo "Utilisation du disque :"
df -h
echo "Mémoire disponible :"
free -h
echo "Charge système :"
uptime
```

Enregistrer le script sous `diagnostic.sh`, puis lui donner les droits d'exécution :

```bash
chmod +x diagnostic.sh
./diagnostic.sh
```

## 6. Tests et validation

Les tests suivants devront être effectués :

- Vérifier la connexion avec le nouvel utilisateur.
- Vérifier les appartenances aux groupes.
- Tester les permissions d'accès au répertoire.
- Vérifier que le service SSH fonctionne.
- Vérifier l'exécution du script Bash.
- Vérifier l'exécution de la tâche planifiée.

**Résultats obtenus :** À compléter après réalisation des tests.

## 7. Difficultés rencontrées et solutions

À compléter pendant la réalisation du laboratoire.

Exemples de difficultés à documenter :
- Problème de permissions sur un répertoire.
- Erreur lors de l'exécution d'un script.
- Problème de démarrage d'un service.
- Mauvaise configuration d'une tâche Cron.

## 8. Compétences développées

- Installation et administration d'un serveur Linux.
- Gestion des comptes utilisateurs et des groupes.
- Gestion des droits et permissions.
- Administration des services avec systemd.
- Planification des tâches avec Cron.
- Automatisation des opérations avec Bash.
- Diagnostic et dépannage système.

## 9. Captures d'écran et preuves techniques

Ajouter les captures suivantes après réalisation :

- Installation et connexion au serveur Ubuntu.
- Liste des utilisateurs et groupes.
- Permissions du répertoire `/srv/projets`.
- État du service SSH.
- Exécution du script Bash.
- Configuration de la tâche Cron.

## 10. Bilan du projet

Ce projet permet de mettre en pratique les bases de l'administration Linux et de découvrir l'automatisation des tâches courantes à l'aide de scripts Bash.

**Statut :** En cours de réalisation.