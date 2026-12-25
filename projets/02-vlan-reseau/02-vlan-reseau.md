# Projet 02 — Conception et configuration d'une infrastructure réseau avec VLAN

## 1. Présentation du projet

Ce projet consiste à concevoir et configurer une infrastructure réseau locale permettant de séparer plusieurs services au sein d'une même organisation.

L'objectif est de mettre en place une segmentation logique du réseau à l'aide de VLAN, de configurer un plan d'adressage IP et de permettre la communication entre les différents réseaux grâce au routage inter-VLAN.

**Type de réalisation :** Travaux pratiques en laboratoire  
**Domaine :** Administration réseaux  
**Niveau :** Intermédiaire

## 2. Objectifs techniques

- Comprendre le fonctionnement d'un réseau local (LAN).
- Concevoir un plan d'adressage IPv4.
- Comprendre le principe de segmentation réseau.
- Créer et configurer plusieurs VLAN.
- Configurer des ports d'accès et des liens trunk.
- Mettre en place le routage inter-VLAN.
- Tester la communication entre les équipements.
- Diagnostiquer les problèmes de connectivité.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Simulateur réseau | Cisco Packet Tracer ou GNS3 |
| Commutateurs | Switches Cisco simulés |
| Routeur | Routeur Cisco simulé |
| Protocole réseau | IPv4 |
| Segmentation | VLAN 802.1Q |
| Tests | Ping et commandes réseau |

## 4. Architecture du laboratoire

L'infrastructure représente une petite entreprise composée de trois services :

- Administration
- Informatique
- Comptabilité

Chaque service dispose de son propre VLAN afin de séparer logiquement les équipements.

### Plan d'adressage IP

| Service | VLAN | Réseau | Passerelle |
|---|---:|---|---|
| Administration | 10 | 192.168.10.0/24 | 192.168.10.1 |
| Informatique | 20 | 192.168.20.0/24 | 192.168.20.1 |
| Comptabilité | 30 | 192.168.30.0/24 | 192.168.30.1 |

Les adresses des postes clients seront configurées dans le sous-réseau correspondant à leur VLAN.

## 5. Étapes de réalisation

### Étape 1 — Création de la topologie réseau

Dans Cisco Packet Tracer ou GNS3 :

- Ajouter un routeur.
- Ajouter un commutateur manageable.
- Ajouter plusieurs postes clients.
- Relier les équipements avec des câbles adaptés.
- Préparer les connexions entre le routeur et le switch.

La topologie doit permettre de connecter plusieurs postes répartis dans trois VLAN.

### Étape 2 — Création des VLAN

Sur le commutateur, créer les trois VLAN :

```bash
enable
configure terminal

vlan 10
name ADMINISTRATION
exit

vlan 20
name INFORMATIQUE
exit

vlan 30
name COMPTABILITE
exit
```

Vérifier la création des VLAN :

```bash
show vlan brief
```

### Étape 3 — Affectation des ports aux VLAN

Exemple de configuration :

```bash
configure terminal

interface range fastEthernet 0/1-5
switchport mode access
switchport access vlan 10
exit

interface range fastEthernet 0/6-10
switchport mode access
switchport access vlan 20
exit

interface range fastEthernet 0/11-15
switchport mode access
switchport access vlan 30
exit
```

Les numéros de ports sont des exemples à adapter à la topologie réelle.

### Étape 4 — Configuration du lien trunk

Le lien entre le commutateur et le routeur doit transporter les différents VLAN.

Exemple :

```bash
interface gigabitEthernet 0/1
switchport mode trunk
switchport trunk allowed vlan 10,20,30
exit
```

Vérifier la configuration :

```bash
show interfaces trunk
```

### Étape 5 — Configuration du routage inter-VLAN

Le routage inter-VLAN peut être réalisé avec la méthode Router-on-a-Stick.

Sur le routeur :

```bash
enable
configure terminal

interface gigabitEthernet 0/0
no shutdown
exit

interface gigabitEthernet 0/0.10
encapsulation dot1Q 10
ip address 192.168.10.1 255.255.255.0
exit

interface gigabitEthernet 0/0.20
encapsulation dot1Q 20
ip address 192.168.20.1 255.255.255.0
exit

interface gigabitEthernet 0/0.30
encapsulation dot1Q 30
ip address 192.168.30.1 255.255.255.0
exit
```

Vérifier les interfaces :

```bash
show ip interface brief
```

### Étape 6 — Configuration des postes clients

Configurer les adresses IP des postes clients.

Exemples :

| Poste | Adresse IP | Masque | Passerelle |
|---|---|---|---|
| PC-ADMIN | 192.168.10.10 | 255.255.255.0 | 192.168.10.1 |
| PC-INFO | 192.168.20.10 | 255.255.255.0 | 192.168.20.1 |
| PC-COMPTA | 192.168.30.10 | 255.255.255.0 | 192.168.30.1 |

### Étape 7 — Tests de connectivité

Depuis les postes clients, effectuer les tests suivants :

Tester la passerelle :

```bash
ping 192.168.10.1
```

Tester un poste d'un autre VLAN :

```bash
ping 192.168.20.10
```

Consulter la configuration du réseau :

```bash
ipconfig
```

Sous Linux :

```bash
ip addr
ip route
```

## 6. Tests et validation

Les vérifications à effectuer sont les suivantes :

- Les trois VLAN sont correctement créés.
- Les ports des commutateurs sont affectés aux bons VLAN.
- Le lien trunk transporte les VLAN attendus.
- Les interfaces du routeur sont opérationnelles.
- Chaque poste communique avec sa passerelle.
- Le routage inter-VLAN fonctionne.
- Les communications entre les VLAN correspondent au comportement attendu.

**Résultats obtenus :** À compléter après les tests du laboratoire.

## 7. Sécurité et bonnes pratiques

- Séparer les services grâce aux VLAN.
- Désactiver les ports inutilisés.
- Éviter d'utiliser le VLAN par défaut pour les postes utilisateurs.
- Limiter les VLAN autorisés sur les liens trunk.
- Prévoir des règles de filtrage entre les réseaux si nécessaire.
- Documenter les ports et les équipements.
- Sauvegarder la configuration des équipements.

## 8. Difficultés rencontrées et solutions

À compléter pendant la réalisation.

Exemples de difficultés à documenter :

- Un poste ne communique pas avec sa passerelle.
- Un VLAN n'est pas autorisé sur le trunk.
- Une interface du routeur est désactivée.
- Une adresse IP ou une passerelle est incorrecte.
- Le routage inter-VLAN ne fonctionne pas.

## 9. Compétences développées

- Conception d'une architecture réseau locale.
- Élaboration d'un plan d'adressage IPv4.
- Configuration des VLAN.
- Configuration des ports access et trunk.
- Configuration du routage inter-VLAN.
- Diagnostic des problèmes réseau.
- Utilisation de commandes Cisco IOS.
- Compréhension de la segmentation réseau.

## 10. Captures d'écran et preuves techniques

Ajouter les captures suivantes après réalisation :

- Topologie complète dans Packet Tracer ou GNS3.
- Liste des VLAN avec `show vlan brief`.
- Configuration du trunk.
- Configuration des interfaces du routeur.
- Configuration IP des postes clients.
- Résultats des tests Ping entre les VLAN.

## 11. Bilan du projet

Ce projet permet de comprendre comment segmenter un réseau local en plusieurs réseaux logiques et comment assurer la communication entre ces réseaux grâce au routage inter-VLAN.

Il constitue une base importante pour la conception et l'administration d'infrastructures réseau en entreprise.

**Statut :** En cours de réalisation.