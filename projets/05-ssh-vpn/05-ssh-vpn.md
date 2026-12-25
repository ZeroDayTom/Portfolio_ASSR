# Projet 05 — Sécurisation des accès distants avec SSH et VPN WireGuard

## 1. Présentation du projet

Ce projet consiste à mettre en place une solution d'administration distante sécurisée à l'aide du protocole SSH et à déployer un VPN avec WireGuard.

SSH (Secure Shell) permet d'administrer un serveur à distance en établissant une connexion chiffrée. WireGuard permet de créer un réseau privé virtuel (VPN) afin de relier de manière sécurisée des équipements distants.

L'objectif est de sécuriser les accès d'administration et de permettre à un client distant d'accéder aux ressources d'un réseau de laboratoire.

**Type de réalisation :** Travaux pratiques en laboratoire  
**Domaine :** Administration systèmes et sécurité réseau  
**Système serveur :** Ubuntu Server LTS  
**Technologies :** OpenSSH et WireGuard  
**Niveau :** Intermédiaire

## 2. Objectifs techniques

- Installer et configurer un serveur SSH.
- Comprendre le fonctionnement du protocole SSH.
- Créer une paire de clés SSH.
- Authentifier un utilisateur à l'aide d'une clé publique.
- Sécuriser la configuration du serveur SSH.
- Installer et configurer WireGuard.
- Créer une interface VPN.
- Établir un tunnel sécurisé entre deux machines.
- Vérifier la connectivité entre les équipements.
- Analyser les journaux de connexion.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Système serveur | Ubuntu Server LTS |
| Système client | Ubuntu Desktop ou Windows |
| Administration distante | OpenSSH |
| VPN | WireGuard |
| Chiffrement | Cryptographie à clés publiques |
| Réseau | IPv4 |
| Tests | SSH, ping, wg |
| Pare-feu | UFW |

## 4. Architecture du laboratoire

Le laboratoire comprend un serveur Ubuntu et un client distant.

Le serveur héberge le service SSH et le serveur VPN WireGuard.

### Plan d'adressage

| Équipement | Adresse |
|---|---|
| Serveur LAN | 192.168.10.10 |
| Serveur VPN | 10.10.10.1 |
| Client VPN | 10.10.10.2 |

Réseau VPN : `10.10.10.0/24`

Port WireGuard proposé : `51820/UDP`

Le port SSH utilisé dans ce laboratoire est le port standard `22/TCP`.

### Architecture logique

```text
             Client distant
                  |
                  |
             Internet / LAN
                  |
                  |
             Serveur Ubuntu
                  |
          +-------+-------+
          |               |
        SSH             WireGuard
          |               |
    Administration    Tunnel VPN
                      10.10.10.0/24
```

## 5. Étapes de réalisation

### Étape 1 — Préparation du serveur

Mettre à jour le système :

```bash
sudo apt update
sudo apt upgrade -y
```

Vérifier l'adresse IP :

```bash
ip addr
```

Installer les outils nécessaires :

```bash
sudo apt install openssh-server wireguard ufw -y
```

### Étape 2 — Configuration du service SSH

Vérifier l'état du service :

```bash
sudo systemctl status ssh
```

Activer son démarrage automatique :

```bash
sudo systemctl enable --now ssh
```

Vérifier que le serveur écoute sur le port SSH :

```bash
sudo ss -tlnp | grep ssh
```

Depuis le client, tester la connexion :

```bash
ssh utilisateur@192.168.10.10
```

Remplacer `utilisateur` par le compte réellement créé sur le serveur.

### Étape 3 — Génération d'une paire de clés SSH

Sur le poste client, générer une paire de clés :

```bash
ssh-keygen -t ed25519 -C "client-laboratoire"
```

Deux fichiers sont générés :

- `id_ed25519` : clé privée.
- `id_ed25519.pub` : clé publique.

La clé privée doit rester exclusivement sur le poste client. Elle ne doit jamais être envoyée sur le serveur ni publiée sur GitHub.

Copier la clé publique sur le serveur :

```bash
ssh-copy-id utilisateur@192.168.10.10
```

Tester la connexion par clé :

```bash
ssh utilisateur@192.168.10.10
```

### Étape 4 — Renforcement de la configuration SSH

Modifier le fichier de configuration :

```bash
sudo nano /etc/ssh/sshd_config
```

Exemple de paramètres à étudier :

```text
PermitRootLogin no
PubkeyAuthentication yes
PasswordAuthentication no
```

**Attention :** ne désactiver l'authentification par mot de passe qu'après avoir vérifié qu'une connexion par clé fonctionne dans une seconde session. Conserver une session d'administration ouverte pendant les tests pour éviter de perdre l'accès.

Vérifier la syntaxe :

```bash
sudo sshd -t
```

Recharger le service :

```bash
sudo systemctl reload ssh
```

### Étape 5 — Configuration du pare-feu

Autoriser SSH avant d'activer UFW :

```bash
sudo ufw allow OpenSSH
```

Autoriser le port WireGuard :

```bash
sudo ufw allow 51820/udp
```

Activer le pare-feu :

```bash
sudo ufw enable
```

Vérifier les règles :

```bash
sudo ufw status verbose
```

### Étape 6 — Génération des clés WireGuard

Sur le serveur, créer un répertoire de configuration :

```bash
sudo install -d -m 700 /etc/wireguard
```

Générer les clés du serveur :

```bash
cd /etc/wireguard

sudo sh -c 'umask 077; wg genkey | tee server_private.key | wg pubkey > server_public.key'
```

Générer également une paire de clés pour le client, en conservant la clé privée dans un emplacement protégé sur le client dans un déploiement réel.

Les clés privées ne doivent jamais être publiées ou partagées.

### Étape 7 — Configuration du serveur WireGuard

Créer le fichier :

```bash
sudo nano /etc/wireguard/wg0.conf
```

Exemple de configuration à compléter avec les véritables clés :

```ini
[Interface]
Address = 10.10.10.1/24
ListenPort = 51820
PrivateKey = CLE_PRIVEE_SERVEUR

[Peer]
PublicKey = CLE_PUBLIQUE_CLIENT
AllowedIPs = 10.10.10.2/32
```

Remplacer les valeurs fictives par les clés générées.

Protéger le fichier :

```bash
sudo chmod 600 /etc/wireguard/wg0.conf
```

### Étape 8 — Configuration du client WireGuard

Créer le fichier de configuration du client :

```ini
[Interface]
Address = 10.10.10.2/24
PrivateKey = CLE_PRIVEE_CLIENT

[Peer]
PublicKey = CLE_PUBLIQUE_SERVEUR
Endpoint = IP_ACCESSIBLE_DU_SERVEUR:51820
AllowedIPs = 10.10.10.0/24
PersistentKeepalive = 25
```

L'adresse `Endpoint` doit correspondre à une adresse réellement joignable depuis le client.

Pour une utilisation derrière un routeur NAT, il peut être nécessaire de configurer une redirection du port UDP 51820 vers le serveur.

### Étape 9 — Démarrage du VPN

Sur le serveur :

```bash
sudo systemctl enable --now wg-quick@wg0
```

Vérifier l'interface :

```bash
sudo wg show
```

Vérifier les adresses :

```bash
ip addr show wg0
```

Sur le client, activer le tunnel avec l'outil WireGuard adapté au système d'exploitation.

### Étape 10 — Tests de connectivité

Depuis le client VPN, tester l'adresse du serveur :

```bash
ping 10.10.10.1
```

Tester également une connexion SSH via le VPN :

```bash
ssh utilisateur@10.10.10.1
```

Consulter l'état du tunnel :

```bash
sudo wg show
```

Vérifier les journaux du service :

```bash
sudo journalctl -u wg-quick@wg0
```

## 6. Tests et validation

Effectuer les vérifications suivantes :

- Le service SSH est actif.
- La connexion SSH fonctionne.
- L'authentification par clé publique fonctionne.
- La connexion directe avec le compte root est désactivée.
- Le pare-feu autorise les connexions nécessaires.
- L'interface WireGuard est active.
- Le client et le serveur disposent d'adresses VPN.
- Une poignée de main WireGuard est visible.
- Le client peut joindre le serveur par le tunnel.
- L'administration SSH fonctionne via le VPN.

**Résultats obtenus :** À compléter après réalisation des tests.

## 7. Sécurité et bonnes pratiques

- Utiliser des clés SSH de type Ed25519.
- Protéger les clés privées avec des permissions adaptées.
- Utiliser une phrase secrète pour protéger les clés SSH.
- Désactiver l'accès SSH direct du compte root.
- Désactiver l'authentification par mot de passe uniquement après validation de l'accès par clé.
- Limiter les ports ouverts sur le pare-feu.
- Protéger les fichiers de configuration WireGuard.
- Ne jamais publier les clés privées.
- Maintenir les systèmes à jour.
- Contrôler régulièrement les journaux de connexion.
- Limiter les réseaux autorisés dans `AllowedIPs` aux besoins réels.

## 8. Difficultés rencontrées et solutions

À compléter pendant la réalisation.

Exemples de difficultés à documenter :

- Connexion SSH refusée.
- Clé publique non reconnue.
- Permissions incorrectes sur les fichiers SSH.
- Erreur de syntaxe dans la configuration SSH.
- Tunnel WireGuard inactif.
- Absence de poignée de main entre les pairs.
- Port UDP bloqué par le pare-feu.
- Adresse IP ou configuration `AllowedIPs` incorrecte.
- Problème de routage ou de NAT.

## 9. Compétences développées

- Administration distante avec SSH.
- Gestion des clés cryptographiques.
- Authentification par clé publique.
- Renforcement de la sécurité SSH.
- Configuration d'un pare-feu Linux.
- Déploiement d'un VPN WireGuard.
- Configuration des interfaces réseau virtuelles.
- Diagnostic des connexions sécurisées.
- Analyse des journaux système et réseau.

## 10. Captures d'écran et preuves techniques

Ajouter les captures suivantes après réalisation :

- État du service SSH.
- Génération de la paire de clés SSH, sans afficher la clé privée.
- Connexion SSH réussie.
- Configuration SSH sécurisée, sans informations sensibles.
- État du pare-feu UFW.
- État du service WireGuard.
- Résultat de `wg show`, après masquage des informations sensibles.
- Test Ping à travers le VPN.
- Connexion SSH via l'adresse VPN.

Ne jamais joindre les clés privées SSH ou WireGuard au dépôt GitHub.

## 11. Bilan du projet

Ce projet permet de mettre en place deux mécanismes complémentaires de sécurisation des accès distants.

SSH assure l'administration sécurisée des serveurs, tandis que WireGuard permet de créer un tunnel VPN chiffré entre des équipements distants.

Ces technologies sont couramment utilisées pour administrer et sécuriser des infrastructures informatiques.

**Statut :** En cours de réalisation.