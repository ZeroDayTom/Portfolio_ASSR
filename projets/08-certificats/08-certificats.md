# Projet 08 – Chiffrement, certificats et PKI avec OpenSSL

## 1. Présentation du projet

Ce projet consiste à mettre en place une petite infrastructure de gestion de certificats (PKI) dans un environnement de laboratoire.

L'objectif est de créer une autorité de certification locale (CA), de générer un certificat pour un serveur web et de configurer HTTPS afin de sécuriser les communications entre un client et le serveur.

La réalisation s'appuie sur OpenSSL et Apache2 sous Linux.

**Type de projet :** Laboratoire personnel – mise en pratique  
**Domaine :** Sécurité des systèmes et des réseaux

## 2. Objectifs

- Comprendre le fonctionnement du chiffrement asymétrique.
- Comprendre le rôle des certificats numériques.
- Créer une autorité de certification locale.
- Générer une clé privée et une demande de signature de certificat (CSR).
- Signer un certificat serveur avec l'autorité locale.
- Configurer HTTPS sur un serveur Apache.
- Vérifier la validité du certificat et le fonctionnement de TLS.
- Protéger les clés privées et les certificats.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Système serveur | Ubuntu Server |
| Serveur web | Apache2 |
| Outil cryptographique | OpenSSL |
| Protocole sécurisé | HTTPS / TLS |
| Nom du serveur | web.entreprise.test |
| Client de test | Linux ou Windows |

## 4. Architecture du laboratoire

L'infrastructure comprend :

- Un serveur Linux hébergeant Apache2.
- Une autorité de certification locale.
- Un certificat signé pour le serveur web.
- Un poste client permettant de tester l'accès HTTPS.

**Exemple d'adressage :**

| Machine | Adresse IP |
|---|---|
| Serveur web | 192.168.10.20 |
| Poste client | 192.168.10.30 |

Le nom `web.entreprise.test` devra être associé à l'adresse IP du serveur dans le DNS du laboratoire ou dans le fichier hosts du client.

## 5. Mise en œuvre

### Étape 1 – Installer OpenSSL et Apache2

Sur le serveur Ubuntu :

```bash
sudo apt update
sudo apt install openssl apache2 -y
```

Vérifier la version d'OpenSSL :

```bash
openssl version
```

Vérifier le fonctionnement d'Apache :

```bash
sudo systemctl status apache2
```

### Étape 2 – Créer l'autorité de certification locale

Créer un répertoire pour l'autorité :

```bash
sudo mkdir -p /root/ca
cd /root/ca
```

Générer la clé privée de l'autorité :

```bash
sudo openssl genrsa -aes256 -out ca.key 4096
```

Une phrase secrète sera demandée pour protéger la clé privée.

Créer le certificat de l'autorité :

```bash
sudo openssl req -x509 -new -key ca.key -sha256 -days 3650 -out ca.crt
```

Renseigner les informations demandées. Pour le nom commun (Common Name), utiliser par exemple :

```text
CA-LAB-ENTREPRISE
```

L'autorité de certification est maintenant créée.

**Important :** la clé `ca.key` doit rester strictement privée. Ne jamais la publier sur GitHub ni la copier sur le serveur web.

### Étape 3 – Générer la clé privée du serveur web

Créer un répertoire pour les certificats du serveur :

```bash
sudo mkdir -p /etc/ssl/entreprise
cd /etc/ssl/entreprise
```

Générer la clé privée :

```bash
sudo openssl genrsa -out web.key 2048
```

Protéger les permissions :

```bash
sudo chmod 600 web.key
```

### Étape 4 – Créer une demande de certificat (CSR)

Générer une demande de signature :

```bash
sudo openssl req -new -key web.key -out web.csr
```

Pour le Common Name, indiquer :

```text
web.entreprise.test
```

La demande CSR sera transmise à l'autorité de certification pour signature.

### Étape 5 – Signer le certificat du serveur

Sur la machine qui héberge l'autorité de certification, copier uniquement le fichier CSR vers le répertoire de travail de la CA.

Créer un fichier d'extensions pour le certificat :

```bash
sudo nano /root/ca/web.ext
```

Ajouter :

```ini
basicConstraints = CA:FALSE
keyUsage = digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = DNS:web.entreprise.test, IP:192.168.10.20
```

Signer la demande avec l'autorité :

```bash
cd /root/ca

sudo openssl x509 -req \
-in web.csr \
-CA ca.crt \
-CAkey ca.key \
-CAcreateserial \
-out web.crt \
-days 365 \
-sha256 \
-extfile web.ext
```

Le certificat `web.crt` est maintenant signé par l'autorité locale.

Copier le certificat signé sur le serveur web dans `/etc/ssl/entreprise/`.

### Étape 6 – Configurer Apache en HTTPS

Activer le module SSL :

```bash
sudo a2enmod ssl
```

Créer un fichier de configuration :

```bash
sudo nano /etc/apache2/sites-available/entreprise-ssl.conf
```

Ajouter la configuration suivante :

```apache
<VirtualHost *:443>
    ServerName web.entreprise.test
    DocumentRoot /var/www/html

    SSLEngine on
    SSLCertificateFile /etc/ssl/entreprise/web.crt
    SSLCertificateKeyFile /etc/ssl/entreprise/web.key

    ErrorLog ${APACHE_LOG_DIR}/entreprise-ssl-error.log
    CustomLog ${APACHE_LOG_DIR}/entreprise-ssl-access.log combined
</VirtualHost>
```

Activer le site :

```bash
sudo a2ensite entreprise-ssl.conf
```

Vérifier la configuration :

```bash
sudo apache2ctl configtest
```

Recharger Apache :

```bash
sudo systemctl reload apache2
```

### Étape 7 – Configurer le poste client

Sur le poste client, associer le nom du serveur à son adresse IP dans le fichier hosts.

Sous Linux :

```bash
sudo nano /etc/hosts
```

Ajouter :

```text
192.168.10.20 web.entreprise.test
```

Sous Windows, le fichier hosts se trouve dans :

```text
C:\Windows\System32\drivers\etc\hosts
```

Pour éviter l'avertissement de confiance du navigateur, installer le certificat public de l'autorité `ca.crt` dans le magasin des autorités racines de confiance du client.

Ne jamais installer ni transmettre la clé privée `ca.key` au poste client.

### Étape 8 – Vérifier le fonctionnement

Tester l'accès HTTPS depuis le client :

```text
https://web.entreprise.test
```

Vérifier le certificat :

```bash
openssl verify -CAfile ca.crt web.crt
```

Examiner les informations du certificat :

```bash
openssl x509 -in web.crt -text -noout
```

Tester la négociation TLS :

```bash
openssl s_client -connect web.entreprise.test:443 -servername web.entreprise.test
```

Vérifier également que le certificat présenté correspond bien au nom DNS utilisé.

## 6. Résultats et tests

Cette partie devra être complétée après la réalisation du laboratoire.

| Test | Résultat attendu | Résultat obtenu |
|---|---|---|
| Création de l'autorité | Certificat CA généré | À compléter |
| Génération du certificat serveur | Certificat signé par la CA | À compléter |
| Configuration Apache | Service fonctionnel en HTTPS | À compléter |
| Accès depuis le client | Page web accessible en HTTPS | À compléter |
| Vérification OpenSSL | Certificat reconnu par la CA | À compléter |

## 7. Sécurité et bonnes pratiques

- Protéger les clés privées avec des permissions strictes.
- Conserver la clé privée de l'autorité de certification dans un emplacement sécurisé.
- Ne jamais publier les clés privées sur GitHub.
- Utiliser des certificats adaptés à leur usage.
- Privilégier TLS 1.2 ou TLS 1.3.
- Renouveler les certificats avant leur expiration.
- Sauvegarder les certificats publics et la configuration.
- Ne jamais considérer un certificat comme fiable sans vérifier sa chaîne de certification.

## 8. Difficultés rencontrées

À compléter après la réalisation :

- Difficultés liées à la génération des certificats.
- Problèmes de configuration Apache.
- Erreurs de correspondance entre le nom DNS et le certificat.
- Problèmes de confiance sur le poste client.
- Solutions mises en place.

## 9. Compétences développées

- Utilisation d'OpenSSL.
- Compréhension du chiffrement asymétrique.
- Gestion des clés privées et publiques.
- Création et signature de certificats numériques.
- Compréhension du fonctionnement d'une PKI.
- Configuration d'un serveur web HTTPS.
- Vérification d'une connexion TLS.
- Application des bonnes pratiques de sécurité.

## 10. Captures d'écran et preuves à intégrer

Ajouter des captures réelles de ton laboratoire :

1. Version d'OpenSSL installée.
2. Création de l'autorité de certification.
3. Génération de la demande CSR.
4. Certificat serveur signé.
5. Configuration HTTPS d'Apache.
6. Accès au site depuis le navigateur.
7. Vérification du certificat avec OpenSSL.

Ne pas afficher les clés privées ni les phrases secrètes dans les captures.

## 11. Conclusion

Ce projet m'a permis de découvrir les mécanismes de chiffrement et de gestion des certificats numériques.

La mise en place d'une autorité de certification locale m'a permis de comprendre comment un certificat serveur est généré, signé et utilisé pour sécuriser les échanges avec HTTPS.

Cette mise en pratique renforce mes compétences en administration Linux et en sécurisation des services réseau.