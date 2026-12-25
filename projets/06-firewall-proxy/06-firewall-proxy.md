# Projet 06 — Configuration d'un pare-feu Linux et déploiement d'un serveur proxy

## 1. Présentation du projet

Ce projet consiste à sécuriser un réseau informatique à l'aide d'un pare-feu Linux et à mettre en place un serveur proxy permettant de contrôler les accès Web des postes clients.

Le pare-feu permet de filtrer les connexions réseau entrantes et sortantes selon des règles définies par l'administrateur.

Le serveur proxy Squid joue le rôle d'intermédiaire entre les clients et les ressources Web. Il permet notamment de contrôler les accès, d'appliquer des règles de filtrage et de consulter les journaux de navigation.

**Type de réalisation :** Travaux pratiques en laboratoire  
**Domaine :** Sécurité réseau et administration systèmes  
**Système d'exploitation :** Ubuntu Server LTS  
**Pare-feu :** UFW / Netfilter  
**Proxy :** Squid  
**Niveau :** Intermédiaire

## 2. Objectifs techniques

- Comprendre le fonctionnement d'un pare-feu.
- Installer et configurer UFW.
- Comprendre les règles de filtrage réseau.
- Autoriser et bloquer des ports spécifiques.
- Contrôler les connexions entrantes et sortantes.
- Installer et configurer Squid.
- Configurer un proxy HTTP sur un réseau local.
- Mettre en place des règles d'accès.
- Analyser les journaux du pare-feu et du proxy.
- Tester les règles de sécurité depuis un poste client.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Système serveur | Ubuntu Server LTS |
| Système client | Ubuntu Desktop ou Windows |
| Pare-feu | UFW |
| Filtrage réseau | Netfilter |
| Serveur proxy | Squid |
| Administration | Terminal Linux |
| Tests réseau | Ping, curl, navigateur Web |
| Analyse | Journaux système |

## 4. Architecture du laboratoire

Le laboratoire représente un réseau local dans lequel les postes clients utilisent un serveur Linux pour accéder aux ressources Web.

Le serveur héberge deux fonctions :

- Un pare-feu chargé de contrôler les connexions.
- Un serveur proxy Squid chargé de traiter les requêtes Web des clients.

### Plan d'adressage

| Équipement | Adresse IP |
|---|---|
| Serveur Linux | 192.168.10.10 |
| Client 1 | 192.168.10.20 |
| Client 2 | 192.168.10.30 |
| Réseau local | 192.168.10.0/24 |

Port du proxy Squid : `3128/TCP`

### Architecture logique

```text
          Poste client 1
          192.168.10.20
                 |
                 |
          Poste client 2
          192.168.10.30
                 |
                 |
                 v
          Serveur Ubuntu
          192.168.10.10
                 |
          +------+------+
          |             |
       Pare-feu       Squid
          |             |
          +------+------+
                 |
              Internet
```

Cette architecture est un schéma simplifié. Dans un déploiement réel, le serveur doit être positionné et configuré pour contrôler effectivement les flux réseau.

## 5. Étapes de réalisation

### Étape 1 — Préparation du serveur

Mettre à jour le système :

```bash
sudo apt update
sudo apt upgrade -y
```

Installer les outils nécessaires :

```bash
sudo apt install ufw squid curl -y
```

Vérifier l'adresse IP :

```bash
ip addr
```

### Étape 2 — Configuration du pare-feu UFW

Vérifier l'état du pare-feu :

```bash
sudo ufw status verbose
```

Définir les règles par défaut :

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
```

Autoriser SSH pour conserver l'accès à distance :

```bash
sudo ufw allow OpenSSH
```

Autoriser le proxy uniquement depuis le réseau local :

```bash
sudo ufw allow from 192.168.10.0/24 to any port 3128 proto tcp
```

Activer le pare-feu :

```bash
sudo ufw enable
```

Vérifier les règles :

```bash
sudo ufw status numbered
```

**Attention :** avant d'activer UFW sur un serveur distant, vérifier que le port SSH est autorisé afin de ne pas perdre l'accès à la machine.

### Étape 3 — Vérification des règles de filtrage

Lister les règles :

```bash
sudo ufw status verbose
```

Afficher les ports en écoute :

```bash
sudo ss -tulnp
```

Tester un port depuis le poste client :

```bash
nc -zv 192.168.10.10 3128
```

Tester une connexion SSH :

```bash
ssh utilisateur@192.168.10.10
```

### Étape 4 — Installation et démarrage de Squid

Vérifier l'état du service :

```bash
sudo systemctl status squid
```

Activer son démarrage automatique :

```bash
sudo systemctl enable --now squid
```

Vérifier que Squid écoute sur le port 3128 :

```bash
sudo ss -tlnp | grep 3128
```

### Étape 5 — Configuration du proxy Squid

Sauvegarder le fichier de configuration initial :

```bash
sudo cp /etc/squid/squid.conf /etc/squid/squid.conf.backup
```

Ouvrir le fichier :

```bash
sudo nano /etc/squid/squid.conf
```

Ajouter ou adapter les règles suivantes en veillant à leur ordre :

```text
http_port 3128

acl reseau_local src 192.168.10.0/24

http_access allow reseau_local
http_access deny all
```

La règle `http_access deny all` doit rester après les autorisations nécessaires, car Squid applique les règles dans l'ordre.

Vérifier la syntaxe :

```bash
sudo squid -k parse
```

Redémarrer le service :

```bash
sudo systemctl restart squid
```

Vérifier son état :

```bash
sudo systemctl status squid
```

### Étape 6 — Configuration du filtrage de sites

Créer un fichier contenant des domaines à bloquer dans le cadre du laboratoire :

```bash
sudo nano /etc/squid/sites_bloques.txt
```

Exemple de contenu :

```text
.example.org
.example.net
```

Dans la configuration Squid, ajouter une ACL de blocage avant la règle d'autorisation du réseau local :

```text
acl sites_bloques dstdomain "/etc/squid/sites_bloques.txt"

http_access deny sites_bloques
http_access allow reseau_local
http_access deny all
```

Redémarrer Squid :

```bash
sudo systemctl restart squid
```

Tester le filtrage depuis le poste client.

Les domaines d'exemple sont à remplacer par des domaines de test adaptés au laboratoire.

### Étape 7 — Configuration du poste client

Sur le poste client, configurer le proxy HTTP :

- Adresse du proxy : `192.168.10.10`
- Port : `3128`

Il est également possible de tester depuis un terminal :

```bash
curl -x http://192.168.10.10:3128 http://example.com
```

Tester ensuite un domaine bloqué :

```bash
curl -x http://192.168.10.10:3128 http://example.org
```

Comparer les réponses obtenues.

### Étape 8 — Consultation des journaux Squid

Consulter les requêtes enregistrées :

```bash
sudo tail -f /var/log/squid/access.log
```

Consulter les erreurs :

```bash
sudo tail -f /var/log/squid/cache.log
```

Ces journaux permettent d'identifier les requêtes autorisées, refusées et les éventuels problèmes de fonctionnement.

### Étape 9 — Analyse des règles de sécurité

Vérifier les ports accessibles :

```bash
sudo ufw status verbose
```

Vérifier les services actifs :

```bash
sudo systemctl --type=service --state=running
```

Vérifier les connexions réseau :

```bash
sudo ss -tunap
```

L'objectif est de s'assurer que seuls les services nécessaires sont accessibles depuis le réseau.

## 6. Tests et validation

Effectuer les vérifications suivantes :

- UFW est actif.
- Les connexions entrantes non autorisées sont bloquées.
- SSH reste accessible depuis le réseau d'administration.
- Le port 3128 est accessible depuis le réseau local autorisé.
- Squid est actif.
- Le poste client peut utiliser le proxy.
- Les domaines de test bloqués sont refusés.
- Les requêtes apparaissent dans les journaux Squid.
- Les règles de filtrage sont correctement appliquées.

**Résultats obtenus :** À compléter après réalisation des tests.

## 7. Sécurité et bonnes pratiques

- Appliquer le principe du moindre privilège.
- N'ouvrir que les ports nécessaires.
- Limiter l'accès au proxy au réseau autorisé.
- Conserver une copie de sauvegarde des configurations.
- Contrôler régulièrement les journaux.
- Mettre à jour le système et les services.
- Protéger l'accès SSH.
- Ne pas exposer le proxy directement à Internet sans mesures de sécurité adaptées.
- Documenter les règles de filtrage.
- Tester les modifications avant leur mise en production.

**Limite importante :** un proxy HTTP explicite ne filtre pas automatiquement tout le trafic réseau. Le trafic HTTPS nécessite une approche spécifique et ne doit pas être présenté comme filtré par simple lecture des URL chiffrées.

## 8. Difficultés rencontrées et solutions

À compléter pendant la réalisation.

Exemples de difficultés à documenter :

- Le pare-feu bloque une connexion légitime.
- Le port 3128 n'est pas accessible.
- Squid ne démarre pas après une modification.
- Une ACL est placée dans le mauvais ordre.
- Le poste client n'utilise pas le proxy.
- Un domaine de test n'est pas correctement bloqué.
- Les journaux ne contiennent pas les requêtes attendues.

## 9. Compétences développées

- Administration d'un pare-feu Linux.
- Configuration des règles UFW.
- Compréhension du filtrage réseau.
- Installation et administration de Squid.
- Configuration d'un proxy HTTP.
- Création de règles ACL.
- Contrôle des accès réseau.
- Analyse des journaux système et applicatifs.
- Diagnostic des problèmes de connectivité.
- Application des bonnes pratiques de sécurité.

## 10. Captures d'écran et preuves techniques

Ajouter les captures suivantes après réalisation :

- État du pare-feu UFW.
- Liste des règles de filtrage.
- Ports en écoute sur le serveur.
- État du service Squid.
- Configuration des ACL.
- Configuration proxy du poste client.
- Test d'accès à un site autorisé.
- Test d'accès à un domaine bloqué.
- Extrait du journal `/var/log/squid/access.log`.

Masquer les adresses publiques et les informations sensibles.

## 11. Bilan du projet

Ce projet permet de mettre en place des mécanismes de contrôle et de filtrage des communications réseau.

UFW assure le filtrage des connexions au niveau du serveur, tandis que Squid permet de contrôler les requêtes Web des postes clients.

Cette mise en pratique contribue à comprendre les principes de défense en profondeur et de sécurisation d'une infrastructure informatique.

**Statut :** En cours de réalisation.