# Projet 10 – Stockage, partage de fichiers et sauvegardes

## 1. Présentation du projet

Ce projet consiste à mettre en place un serveur de fichiers sous Linux permettant de centraliser le stockage et le partage de documents entre plusieurs utilisateurs d'un réseau local.

Le serveur utilisera Samba pour rendre les dossiers accessibles depuis des postes Windows ou Linux.

Une procédure de sauvegarde automatisée sera également mise en place afin de protéger les données contre les suppressions accidentelles ou les incidents techniques.

**Type de projet :** Laboratoire personnel – mise en pratique  
**Domaine :** Administration systèmes, stockage et sécurité des données

## 2. Objectifs

- Installer et configurer un serveur de fichiers Linux.
- Mettre en place un partage réseau avec Samba.
- Créer des utilisateurs et des groupes.
- Gérer les permissions d'accès aux dossiers.
- Accéder aux partages depuis un poste Windows.
- Automatiser les sauvegardes.
- Tester la restauration des données.
- Documenter une procédure de sauvegarde et de récupération.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Système serveur | Ubuntu Server |
| Service de partage | Samba |
| Protocole | SMB |
| Outil de sauvegarde | rsync |
| Planification | cron |
| Client | Windows 10/11 ou Linux |
| Réseau | LAN |

## 4. Architecture du laboratoire

Le laboratoire comprend un serveur Linux chargé de centraliser les fichiers et un poste client permettant d'accéder aux partages.

**Exemple d'adressage :**

| Équipement | Adresse IP |
|---|---|
| Serveur de fichiers | 192.168.10.50 |
| Poste client Windows | 192.168.10.30 |

**Organisation des dossiers :**

```text
/srv/partages/
├── commun/
├── administration/
└── informatique/

/srv/sauvegardes/
└── partages/
```

Les dossiers seront associés à des groupes afin de contrôler les droits d'accès.

## 5. Mise en œuvre

### Étape 1 – Installer Samba

Sur le serveur Ubuntu :

```bash
sudo apt update
sudo apt install samba -y
```

Vérifier le service :

```bash
sudo systemctl status smbd
```

Afficher la version :

```bash
smbd --version
```

### Étape 2 – Créer les groupes et utilisateurs

Créer les groupes :

```bash
sudo groupadd partage_commun
sudo groupadd administration
sudo groupadd informatique
```

Créer des utilisateurs de test :

```bash
sudo adduser alice
sudo adduser bob
sudo adduser charlie
```

Associer les utilisateurs aux groupes :

```bash
sudo usermod -aG partage_commun alice
sudo usermod -aG administration bob
sudo usermod -aG informatique charlie
```

Ajouter les utilisateurs à la base Samba :

```bash
sudo smbpasswd -a alice
sudo smbpasswd -a bob
sudo smbpasswd -a charlie
```

Chaque utilisateur devra définir un mot de passe Samba.

### Étape 3 – Créer les répertoires partagés

Créer les dossiers :

```bash
sudo mkdir -p /srv/partages/commun
sudo mkdir -p /srv/partages/administration
sudo mkdir -p /srv/partages/informatique
```

Attribuer les groupes :

```bash
sudo chown root:partage_commun /srv/partages/commun
sudo chown root:administration /srv/partages/administration
sudo chown root:informatique /srv/partages/informatique
```

Configurer les permissions :

```bash
sudo chmod 2770 /srv/partages/commun
sudo chmod 2770 /srv/partages/administration
sudo chmod 2770 /srv/partages/informatique
```

Le bit spécial `2` permet de conserver le groupe du répertoire pour les nouveaux fichiers et sous-répertoires.

### Étape 4 – Configurer Samba

Sauvegarder le fichier de configuration initial :

```bash
sudo cp /etc/samba/smb.conf /etc/samba/smb.conf.backup
```

Modifier la configuration :

```bash
sudo nano /etc/samba/smb.conf
```

Ajouter à la fin :

```ini
[Commun]
   path = /srv/partages/commun
   browseable = yes
   read only = no
   valid users = @partage_commun
   create mask = 0660
   directory mask = 2770

[Administration]
   path = /srv/partages/administration
   browseable = yes
   read only = no
   valid users = @administration
   create mask = 0660
   directory mask = 2770

[Informatique]
   path = /srv/partages/informatique
   browseable = yes
   read only = no
   valid users = @informatique
   create mask = 0660
   directory mask = 2770
```

Vérifier la configuration :

```bash
sudo testparm
```

Redémarrer Samba :

```bash
sudo systemctl restart smbd
```

Vérifier le service :

```bash
sudo systemctl status smbd
```

### Étape 5 – Configurer le pare-feu

Si UFW est utilisé :

```bash
sudo ufw allow from 192.168.10.0/24 to any app Samba
```

Vérifier les règles :

```bash
sudo ufw status
```

Adapter le réseau autorisé à ton laboratoire. Le partage SMB ne doit pas être exposé directement sur Internet.

### Étape 6 – Tester l'accès depuis Windows

Depuis le poste Windows :

1. Ouvrir l'explorateur de fichiers.
2. Cliquer sur la barre d'adresse.
3. Saisir le chemin réseau :

```text
\\192.168.10.50\Commun
```

4. Saisir les identifiants Samba d'un utilisateur autorisé.
5. Tester la création d'un fichier.

Réaliser ensuite les mêmes tests avec les partages Administration et Informatique.

Vérifier qu'un utilisateur non autorisé ne peut pas accéder aux dossiers protégés.

### Étape 7 – Installer rsync pour les sauvegardes

Sur Ubuntu :

```bash
sudo apt install rsync -y
```

Créer le répertoire de sauvegarde :

```bash
sudo mkdir -p /srv/sauvegardes/partages
```

Effectuer une première sauvegarde :

```bash
sudo rsync -a /srv/partages/ /srv/sauvegardes/partages/
```

L'option `-a` permet de conserver notamment les permissions, les dates et la structure des répertoires.

### Étape 8 – Créer un script de sauvegarde

Créer un fichier :

```bash
sudo nano /usr/local/bin/sauvegarde-partages.sh
```

Ajouter :

```bash
#!/bin/bash

SOURCE="/srv/partages/"
DESTINATION="/srv/sauvegardes/partages/"
LOG="/var/log/sauvegarde-partages.log"

echo "Début de la sauvegarde : $(date)" >> "$LOG"

if rsync -a "$SOURCE" "$DESTINATION" >> "$LOG" 2>&1; then
    echo "Sauvegarde terminée avec succès : $(date)" >> "$LOG"
else
    echo "ERREUR pendant la sauvegarde : $(date)" >> "$LOG"
    exit 1
fi
```

Rendre le script exécutable :

```bash
sudo chmod 750 /usr/local/bin/sauvegarde-partages.sh
```

Lancer un test :

```bash
sudo /usr/local/bin/sauvegarde-partages.sh
```

Consulter le journal :

```bash
sudo tail -n 20 /var/log/sauvegarde-partages.log
```

**Attention :** cette première version synchronise les fichiers vers une destination fixe. Elle ne conserve pas plusieurs versions historiques et ne protège pas contre la suppression propagée. Une sauvegarde de production doit prévoir une rétention, des versions ou des instantanés.

### Étape 9 – Automatiser la sauvegarde avec cron

Ouvrir la configuration cron de root :

```bash
sudo crontab -e
```

Ajouter cette ligne pour lancer une sauvegarde chaque jour à 2 heures :

```cron
0 2 * * * /usr/local/bin/sauvegarde-partages.sh
```

Vérifier la planification :

```bash
sudo crontab -l
```

### Étape 10 – Tester la restauration

Créer un fichier de test dans un partage :

```bash
sudo touch /srv/partages/commun/test-restauration.txt
```

Lancer une sauvegarde :

```bash
sudo /usr/local/bin/sauvegarde-partages.sh
```

Supprimer ensuite le fichier original :

```bash
sudo rm /srv/partages/commun/test-restauration.txt
```

Restaurer le fichier depuis la sauvegarde :

```bash
sudo cp /srv/sauvegardes/partages/commun/test-restauration.txt \
/srv/partages/commun/
```

Vérifier sa présence :

```bash
ls -l /srv/partages/commun/
```

Ce test démontre le principe de restauration d'un fichier après suppression accidentelle.

## 6. Tests et résultats

À compléter après la réalisation du laboratoire.

| Test | Résultat attendu | Résultat obtenu |
|---|---|---|
| Installation Samba | Service fonctionnel | À compléter |
| Accès au partage Commun | Utilisateur autorisé | À compléter |
| Contrôle des permissions | Accès refusé aux utilisateurs non autorisés | À compléter |
| Sauvegarde rsync | Fichiers copiés | À compléter |
| Planification cron | Sauvegarde exécutée automatiquement | À compléter |
| Restauration | Fichier récupéré | À compléter |

## 7. Sécurité et bonnes pratiques

- Utiliser des comptes individuels.
- Attribuer les permissions selon le principe du moindre privilège.
- Limiter l'accès SMB au réseau local autorisé.
- Ne pas exposer le port SMB directement sur Internet.
- Protéger les sauvegardes contre les accès non autorisés.
- Conserver plusieurs versions des sauvegardes.
- Prévoir une copie sur un autre support ou un autre emplacement.
- Tester régulièrement les restaurations.
- Documenter les procédures de sauvegarde.
- Ne jamais publier de mots de passe ou de données personnelles sur GitHub.

Une sauvegarde située sur le même serveur ne protège pas contre la panne ou le vol de ce serveur. Pour une stratégie plus robuste, prévoir une copie externe ou hors ligne.

## 8. Difficultés rencontrées

À compléter après la réalisation :

- Difficultés liées à la configuration de Samba.
- Problèmes de permissions Linux.
- Difficultés d'authentification depuis Windows.
- Problèmes d'exécution du script de sauvegarde.
- Difficultés liées à la restauration des fichiers.
- Solutions mises en place.

## 9. Compétences développées

- Administration d'un serveur Linux.
- Installation et configuration de Samba.
- Gestion des utilisateurs et des groupes.
- Gestion des permissions et des droits d'accès.
- Administration du partage de fichiers SMB.
- Utilisation de rsync.
- Écriture de scripts Bash.
- Planification des tâches avec cron.
- Mise en place d'une procédure de sauvegarde et de restauration.
- Application des bonnes pratiques de sécurité des données.

## 10. Captures d'écran et preuves à intégrer

Ajouter des captures réelles de ton laboratoire :

1. Installation et état du service Samba.
2. Création des utilisateurs et groupes.
3. Configuration des partages dans `smb.conf`.
4. Résultat de la commande `testparm`.
5. Accès au partage depuis Windows.
6. Exécution du script de sauvegarde.
7. Contenu du journal de sauvegarde.
8. Test de restauration réussi.

Masquer les informations sensibles avant publication.

## 11. Conclusion

Ce projet m'a permis de mettre en place un serveur de fichiers centralisé sous Linux et de gérer les accès aux ressources partagées à l'aide de Samba.

La mise en place de sauvegardes automatisées avec rsync et cron m'a également permis de comprendre l'importance de la protection des données et des procédures de restauration.

Cette réalisation renforce mes compétences en administration Linux, gestion des permissions, partage réseau et continuité des services informatiques.