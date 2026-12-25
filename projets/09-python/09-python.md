# Projet 09 – Automatisation des tâches d'administration avec Python

## 1. Présentation du projet

Ce projet consiste à développer un outil d'automatisation en Python destiné à faciliter certaines tâches courantes d'administration systèmes et réseaux.

Le script permettra de contrôler la disponibilité de plusieurs équipements ou serveurs, de vérifier leur connectivité réseau et de générer un rapport contenant les résultats des contrôles.

Cette réalisation permet de découvrir comment Python peut être utilisé pour simplifier les opérations répétitives et améliorer le suivi d'une infrastructure informatique.

**Type de projet :** Laboratoire personnel – mise en pratique  
**Domaine :** Administration systèmes, réseaux et scripting

## 2. Objectifs

- Découvrir les bases de la programmation Python.
- Utiliser des variables, fonctions, conditions et boucles.
- Automatiser des tests de connectivité réseau.
- Contrôler la disponibilité de plusieurs machines.
- Enregistrer les résultats dans un fichier.
- Générer un rapport automatique.
- Gérer les erreurs et les exceptions.
- Améliorer la maintenance et le suivi d'une infrastructure.

## 3. Environnement technique

| Élément | Technologie |
|---|---|
| Système d'exploitation | Ubuntu Server ou Windows |
| Langage | Python 3 |
| Éditeur de code | Visual Studio Code |
| Bibliothèques | subprocess, datetime, csv |
| Format du rapport | CSV |
| Machines de test | Serveur Linux, poste client, routeur |

## 4. Architecture du laboratoire

Le script Python sera exécuté depuis une machine d'administration.

Il effectuera des tests de connectivité vers plusieurs équipements du réseau local.

**Exemple d'infrastructure :**

| Équipement | Adresse IP |
|---|---|
| Passerelle | 192.168.10.1 |
| Serveur Linux | 192.168.10.20 |
| Serveur Windows | 192.168.10.30 |
| Poste client | 192.168.10.40 |

Le script vérifiera si les équipements répondent aux tests réseau et enregistrera les résultats dans un fichier CSV.

## 5. Mise en œuvre

### Étape 1 – Installer Python

Sur Ubuntu :

```bash
sudo apt update
sudo apt install python3 python3-pip -y
```

Vérifier l'installation :

```bash
python3 --version
```

Sous Windows, installer Python 3 puis vérifier dans le terminal :

```powershell
python --version
```

### Étape 2 – Créer le projet

Créer un répertoire :

```bash
mkdir automatisation-python
cd automatisation-python
```

Créer le fichier :

```bash
touch supervision.py
```

Ouvrir le dossier dans Visual Studio Code :

```bash
code .
```

### Étape 3 – Définir les équipements à contrôler

Dans le fichier `supervision.py`, ajouter :

```python
import subprocess
import platform
import csv
from datetime import datetime

equipements = {
    "Passerelle": "192.168.10.1",
    "Serveur Linux": "192.168.10.20",
    "Serveur Windows": "192.168.10.30",
    "Poste client": "192.168.10.40"
}
```

Cette liste contient les noms et les adresses IP des équipements du laboratoire.

Adapter les adresses IP à ton propre réseau.

### Étape 4 – Créer une fonction de test réseau

Ajouter la fonction suivante :

```python
def tester_connectivite(adresse_ip):
    systeme = platform.system().lower()

    if systeme == "windows":
        commande = ["ping", "-n", "1", "-w", "2000", adresse_ip]
    else:
        commande = ["ping", "-c", "1", "-W", "2", adresse_ip]

    try:
        resultat = subprocess.run(
            commande,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=4
        )

        return resultat.returncode == 0

    except subprocess.TimeoutExpired:
        return False

    except OSError:
        return False
```

La fonction utilise la commande `ping` pour vérifier si une machine répond.

Elle retourne `True` si le test réussit et `False` dans le cas contraire.

**Remarque :** certains équipements bloquent les requêtes ICMP. Un échec du ping ne signifie donc pas nécessairement que le service ou la machine est hors service.

### Étape 5 – Contrôler tous les équipements

Ajouter :

```python
def controler_equipements():
    resultats = []

    for nom, adresse_ip in equipements.items():
        disponible = tester_connectivite(adresse_ip)

        statut = "DISPONIBLE" if disponible else "INDISPONIBLE"

        print(f"{nom} - {adresse_ip} : {statut}")

        resultats.append({
            "date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "equipement": nom,
            "adresse_ip": adresse_ip,
            "statut": statut
        })

    return resultats
```

Cette fonction parcourt la liste des équipements et effectue un test pour chacun.

### Étape 6 – Générer un rapport CSV

Ajouter :

```python
def generer_rapport(resultats):
    nom_fichier = "rapport_supervision.csv"

    with open(nom_fichier, "w", newline="", encoding="utf-8") as fichier:
        champs = ["date", "equipement", "adresse_ip", "statut"]

        writer = csv.DictWriter(
            fichier,
            fieldnames=champs
        )

        writer.writeheader()
        writer.writerows(resultats)

    print(f"\nRapport généré : {nom_fichier}")
```

Le fichier CSV contiendra les résultats des contrôles.

Il pourra être ouvert avec Excel ou LibreOffice Calc.

### Étape 7 – Créer le programme principal

À la fin du fichier, ajouter :

```python
def main():
    print("=== OUTIL DE CONTROLE RESEAU ===\n")

    resultats = controler_equipements()
    generer_rapport(resultats)

    print("\nContrôle terminé.")


if __name__ == "__main__":
    main()
```

Le programme principal lance les contrôles puis génère le rapport.

### Étape 8 – Exécuter le script

Dans le terminal :

```bash
python3 supervision.py
```

Sous Windows :

```powershell
python supervision.py
```

Exemple de sortie attendue :

```text
=== OUTIL DE CONTROLE RESEAU ===

Passerelle - 192.168.10.1 : DISPONIBLE
Serveur Linux - 192.168.10.20 : DISPONIBLE
Serveur Windows - 192.168.10.30 : INDISPONIBLE
Poste client - 192.168.10.40 : DISPONIBLE

Rapport généré : rapport_supervision.csv

Contrôle terminé.
```

Cet affichage est un exemple : les résultats réels dépendront de ton laboratoire.

## 6. Améliorations possibles

Pour aller plus loin, plusieurs fonctionnalités peuvent être ajoutées :

- Contrôler automatiquement les équipements à intervalles réguliers.
- Ajouter un journal d'événements.
- Envoyer une notification lorsqu'un équipement ne répond plus.
- Vérifier l'ouverture de ports TCP spécifiques.
- Ajouter une interface graphique simple.
- Générer un rapport HTML.
- Ajouter un fichier de configuration externe pour les adresses IP.

## 7. Tests et résultats

À compléter après la réalisation du laboratoire.

| Test | Résultat attendu | Résultat obtenu |
|---|---|---|
| Exécution du script | Programme exécuté sans erreur | À compléter |
| Test de la passerelle | État correctement détecté | À compléter |
| Test du serveur Linux | État correctement détecté | À compléter |
| Test d'une machine indisponible | État indisponible détecté | À compléter |
| Génération du rapport | Fichier CSV créé | À compléter |

## 8. Sécurité et bonnes pratiques

- Ne contrôler que des équipements autorisés.
- Éviter d'intégrer des mots de passe directement dans le code.
- Vérifier les entrées et les adresses IP utilisées.
- Gérer les erreurs et les délais d'attente.
- Limiter la fréquence des contrôles.
- Documenter le fonctionnement du script.
- Utiliser Git pour conserver l'historique des modifications.
- Ne pas publier d'informations sensibles sur GitHub.

## 9. Difficultés rencontrées

À compléter après la réalisation :

- Difficultés liées à la syntaxe Python.
- Problèmes d'exécution des commandes système.
- Gestion des erreurs et des délais d'attente.
- Difficultés liées à la génération du fichier CSV.
- Solutions mises en place.

## 10. Compétences développées

- Programmation Python.
- Automatisation des tâches d'administration.
- Utilisation de fonctions et de structures de contrôle.
- Exécution de commandes système depuis Python.
- Tests de connectivité réseau.
- Gestion des erreurs.
- Génération de rapports CSV.
- Organisation et documentation d'un projet technique.

## 11. Captures d'écran et preuves à intégrer

Ajouter des captures réelles de ton laboratoire :

1. Installation et version de Python.
2. Code source dans Visual Studio Code.
3. Exécution du script dans le terminal.
4. Résultats des tests de connectivité.
5. Fichier CSV généré.
6. Ouverture du rapport dans un tableur.

## 12. Conclusion

Ce projet m'a permis de découvrir Python dans le contexte de l'administration systèmes et réseaux.

La création d'un script de contrôle réseau m'a permis de comprendre comment automatiser des tâches répétitives, vérifier la disponibilité des équipements et produire des rapports exploitables.

Cette mise en pratique constitue une première étape vers le développement d'outils d'administration plus complets et plus performants.