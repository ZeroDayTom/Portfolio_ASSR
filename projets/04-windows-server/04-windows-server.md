# Projet 04 — Déploiement et administration de Windows Server avec Active Directory

## 1. Présentation du projet

Ce projet consiste à déployer un environnement Windows Server permettant de centraliser l'administration des utilisateurs, des ordinateurs et des ressources d'un réseau informatique.

La solution repose sur Active Directory Domain Services (AD DS), qui permet de gérer les identités et les authentifications au sein d'un domaine Windows.

Le laboratoire comprend également la configuration du service DNS, la création d'unités d'organisation (OU), la gestion des comptes utilisateurs et la mise en place de stratégies de groupe (GPO).

**Type de réalisation :** Travaux pratiques en laboratoire  
**Domaine :** Administration systèmes Windows  
**Système serveur :** Windows Server 2022 ou 2025  
**Système client :** Windows 10 ou Windows 11 Pro  
**Niveau :** Intermédiaire

## 2. Objectifs techniques

- Installer et configurer Windows Server.
- Configurer le nom du serveur et son adressage IP.
- Installer le rôle Active Directory Domain Services.
- Promouvoir le serveur en contrôleur de domaine.
- Installer et configurer le service DNS.
- Créer un domaine Active Directory.
- Organiser les utilisateurs et ordinateurs avec des OU.
- Créer des comptes utilisateurs et des groupes.
- Intégrer un poste client au domaine.
- Créer et appliquer des stratégies de groupe (GPO).
- Administrer l'environnement avec PowerShell.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Système serveur | Windows Server 2022/2025 |
| Système client | Windows 11 Pro |
| Virtualisation | VirtualBox ou VMware |
| Annuaire | Active Directory |
| Résolution de noms | DNS |
| Gestion des stratégies | Group Policy Management |
| Administration | Server Manager |
| Automatisation | PowerShell |
| Réseau | IPv4 |

## 4. Architecture du laboratoire

Le laboratoire représente le réseau informatique d'une petite entreprise.

Il comprend :

- Un serveur Windows Server.
- Un contrôleur de domaine Active Directory.
- Un service DNS.
- Un poste client Windows intégré au domaine.

### Plan d'adressage IP

| Équipement | Nom | Adresse IP |
|---|---|---|
| Serveur | SRV-AD01 | 192.168.10.10 |
| Client | PC-CLIENT01 | 192.168.10.20 |
| Passerelle | Routeur | 192.168.10.1 |

Masque réseau : `255.255.255.0`

DNS du poste client : `192.168.10.10`

### Domaine Active Directory

Nom du domaine de laboratoire :

`entreprise.test`

Nom NetBIOS proposé :

`ENTREPRISE`

Ce domaine est réservé au laboratoire et ne représente pas un domaine public.

## 5. Étapes de réalisation

### Étape 1 — Installation de Windows Server

- Créer une machine virtuelle.
- Installer Windows Server.
- Configurer un mot de passe administrateur.
- Installer les mises à jour.
- Renommer le serveur.

Nom du serveur :

`SRV-AD01`

Pour vérifier le nom de la machine :

```powershell
hostname
```

### Étape 2 — Configuration réseau

Configurer une adresse IP statique sur le serveur.

Paramètres :

- Adresse IP : `192.168.10.10`
- Masque : `255.255.255.0`
- Passerelle : `192.168.10.1`
- DNS préféré : `192.168.10.10`

Vérifier la configuration :

```powershell
ipconfig /all
```

Tester la connectivité :

```powershell
ping 192.168.10.1
```

### Étape 3 — Installation du rôle Active Directory

Ouvrir Server Manager.

Sélectionner :

1. Add Roles and Features.
2. Role-based or feature-based installation.
3. Sélectionner le serveur.
4. Cocher Active Directory Domain Services.
5. Ajouter les fonctionnalités nécessaires.
6. Lancer l'installation.

Il est également possible d'utiliser PowerShell :

```powershell
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
```

### Étape 4 — Promotion du serveur en contrôleur de domaine

Dans Server Manager :

1. Cliquer sur la notification d'installation.
2. Sélectionner Promote this server to a domain controller.
3. Choisir Add a new forest.
4. Saisir `entreprise.test`.
5. Définir le mot de passe DSRM.
6. Vérifier les options proposées.
7. Lancer la promotion.
8. Redémarrer le serveur.

La promotion crée le domaine Active Directory et configure normalement le service DNS associé.

### Étape 5 — Vérification d'Active Directory et DNS

Après redémarrage, ouvrir Active Directory Users and Computers.

Vérifier que le domaine `entreprise.test` est présent.

Vérifier également le service DNS :

```powershell
Get-Service DNS
```

Contrôler la configuration du domaine :

```powershell
Get-ADDomain
```

Vérifier la résolution DNS :

```powershell
nslookup entreprise.test
```

### Étape 6 — Création des unités d'organisation

Créer une organisation logique pour les différents services de l'entreprise.

Exemple :

```text
entreprise.test
│
├── Utilisateurs
│   ├── Administration
│   ├── Informatique
│   └── Comptabilite
│
├── Ordinateurs
│
└── Groupes
```

Les unités d'organisation permettent de faciliter l'administration et l'application des stratégies de groupe.

### Étape 7 — Création des utilisateurs et groupes

Créer un utilisateur de laboratoire :

```powershell
New-ADUser `
-Name "Jean Dupont" `
-GivenName "Jean" `
-Surname "Dupont" `
-SamAccountName "jdupont" `
-UserPrincipalName "jdupont@entreprise.test" `
-Path "OU=Administration,OU=Utilisateurs,DC=entreprise,DC=test" `
-AccountPassword (Read-Host -AsSecureString "Mot de passe") `
-Enabled $true
```

Créer un groupe :

```powershell
New-ADGroup `
-Name "GG_Administration" `
-GroupScope Global `
-GroupCategory Security `
-Path "OU=Groupes,DC=entreprise,DC=test"
```

Ajouter l'utilisateur au groupe :

```powershell
Add-ADGroupMember `
-Identity "GG_Administration" `
-Members "jdupont"
```

Vérifier les informations :

```powershell
Get-ADUser jdupont -Properties *
```

### Étape 8 — Intégration d'un poste client au domaine

Sur le poste Windows 11 Pro :

1. Configurer l'adresse IP du poste.
2. Définir le DNS sur `192.168.10.10`.
3. Vérifier que le serveur répond.
4. Ouvrir les paramètres système.
5. Accéder aux paramètres de nom de l'ordinateur.
6. Choisir l'intégration à un domaine.
7. Saisir `entreprise.test`.
8. Fournir un compte autorisé à joindre le domaine.
9. Redémarrer le poste.

Vérifier ensuite que l'ordinateur apparaît dans Active Directory.

**Attention :** l'intégration à un domaine Active Directory classique nécessite une édition Windows compatible, telle que Windows 11 Pro. Windows Home ne permet pas cette intégration.

### Étape 9 — Configuration des stratégies de groupe (GPO)

Ouvrir Group Policy Management.

Créer une nouvelle GPO :

`GPO_Administration`

Exemples de paramètres à étudier dans le laboratoire :

- Configurer une politique de verrouillage de session.
- Définir une stratégie de mot de passe adaptée.
- Désactiver certaines fonctionnalités non nécessaires.
- Configurer un message d'ouverture de session.
- Déployer un paramètre commun aux postes clients.

Lier la GPO à l'unité d'organisation concernée.

Sur le poste client, actualiser les stratégies :

```powershell
gpupdate /force
```

Vérifier les stratégies appliquées :

```powershell
gpresult /r
```

Pour générer un rapport détaillé :

```powershell
gpresult /h C:\Temp\rapport-gpo.html
```

## 6. Tests et validation

Effectuer les vérifications suivantes :

- Le serveur possède une adresse IP fixe.
- Le rôle AD DS est installé.
- Le contrôleur de domaine fonctionne.
- Le domaine `entreprise.test` est accessible.
- Le service DNS fonctionne.
- Les unités d'organisation sont créées.
- Les utilisateurs et groupes sont présents.
- Le poste client rejoint le domaine.
- L'authentification avec un compte du domaine fonctionne.
- Les stratégies de groupe sont appliquées.

Commandes utiles :

```powershell
Get-ADDomain
Get-ADUser -Filter *
Get-ADGroup -Filter *
Get-Service DNS
dcdiag
gpresult /r
```

**Résultats obtenus :** À compléter après réalisation des tests.

## 7. Sécurité et bonnes pratiques

- Utiliser des mots de passe robustes.
- Ne pas utiliser le compte Administrateur du domaine pour les tâches quotidiennes.
- Séparer les comptes d'administration et les comptes utilisateurs.
- Organiser les comptes dans des OU adaptées.
- Appliquer le principe du moindre privilège.
- Limiter les droits d'administration.
- Mettre en place des stratégies de verrouillage et de sécurité.
- Effectuer des sauvegardes régulières de l'état du système.
- Maintenir Windows Server à jour.
- Ne jamais publier les mots de passe ou les informations sensibles sur GitHub.

## 8. Difficultés rencontrées et solutions

À compléter pendant la réalisation.

Exemples de difficultés à documenter :

- Le poste client ne trouve pas le domaine.
- Le DNS ne résout pas le nom du contrôleur de domaine.
- La promotion du serveur échoue.
- L'utilisateur ne peut pas se connecter au domaine.
- La GPO ne s'applique pas au poste client.
- Le poste client utilise un mauvais serveur DNS.
- Un problème de droits empêche la création d'un utilisateur.

## 9. Compétences développées

- Installation et administration de Windows Server.
- Déploiement d'Active Directory.
- Gestion des contrôleurs de domaine.
- Configuration du service DNS.
- Gestion des utilisateurs et groupes.
- Organisation des unités d'organisation.
- Intégration de postes clients dans un domaine.
- Création et administration des GPO.
- Utilisation de PowerShell.
- Diagnostic d'un environnement Windows en réseau.

## 10. Captures d'écran et preuves techniques

Ajouter les captures suivantes après réalisation :

- Tableau de bord Server Manager.
- Rôles Active Directory et DNS installés.
- Domaine `entreprise.test` dans Active Directory.
- Arborescence des unités d'organisation.
- Comptes utilisateurs et groupes créés.
- Poste client intégré au domaine.
- Configuration d'une GPO.
- Résultat de `gpresult /r`.
- Résultat de la commande `dcdiag`.

Masquer les informations sensibles avant publication.

## 11. Bilan du projet

Ce projet permet de découvrir le fonctionnement d'un environnement Windows Server centralisé.

Il met en pratique la gestion des identités, des ressources et des stratégies de sécurité à travers Active Directory, DNS, les GPO et PowerShell.

Ces compétences sont essentielles pour administrer un parc informatique dans une organisation.

**Statut :** En cours de réalisation.