<div align="center">

# React DevOps Project

**Projet d’apprentissage DevOps : une application React conteneurisée avec Docker, servie par Nginx et surveillée par Prometheus**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-multi--stage-2496ED?logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-alpine-009639?logo=nginx&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-monitoring-E6522C?logo=prometheus&logoColor=white)
![Docker Hub](https://img.shields.io/badge/Docker_Hub-bluekayn11%2Freact--devops--app-2496ED?logo=docker&logoColor=white)

<br>

<img src="docs/screenshots/application.jpg" alt="Application React lancée en local" width="80%">

</div>

---

## Sommaire

- [Présentation](#présentation)
- [Chaîne DevOps](#chaîne-devops)
- [Stack technique](#stack-technique)
- [Installation et lancement](#installation-et-lancement)
- [Docker et monitoring](#docker-et-monitoring)
- [État du dépôt](#état-du-dépôt)
- [Structure du projet](#structure-du-projet)
- [Auteur](#auteur)

---

## Présentation

L’objectif du projet est de parcourir toutes les étapes d’une chaîne DevOps sur une application React simple : code, build, tests, release, déploiement, exploitation et monitoring. L’interface est volontairement minimale (page de démarrage Create React App) pour se concentrer sur l’outillage.

---

## Chaîne DevOps

```mermaid
flowchart LR
    A[Code<br>React 18] --> B[Build<br>Node 18]
    B --> C[Tests<br>Jest]
    C --> D[Release<br>image Docker]
    D --> E[Deploy<br>Docker Hub]
    E --> F[Operate<br>Nginx + Compose]
    F --> G[Monitor<br>Prometheus]
```

| Étape | Outils |
| --- | --- |
| Code | React 18, ESLint |
| Build | Node 18 Alpine, build multi-stage |
| Tests | Jest, React Testing Library, couverture de code |
| Release | Image `bluekayn11/react-devops-app` sur Docker Hub |
| Operate | Nginx Alpine, Docker Compose, volume de logs |
| Monitor | Prometheus (cibles `app:80` et métriques du démon Docker sur `9323`) |

---

## Stack technique

| Domaine | Outils |
| --- | --- |
| Application | React 18, Create React App (`react-scripts` 5), web-vitals |
| Tests | Jest, React Testing Library, jest-dom |
| Conteneurs | Docker, Docker Compose |
| Serveur web | Nginx Alpine avec healthcheck sur `/health` |
| Monitoring | Prometheus |

---

## Installation et lancement

**Prérequis :** Node.js 18 ou plus récent, npm, et Docker pour la partie conteneurs.

```bash
git clone https://github.com/JENNAH-IMAD/react-devops-project.git
cd react-devops-project
npm install
npm start
```

L’application est disponible sur **http://localhost:3000**.

### Scripts disponibles

| Commande | Rôle |
| --- | --- |
| `npm start` | Serveur de développement |
| `npm test` | Tests avec couverture (`--coverage --watchAll=false`) |
| `npm run test:watch` | Tests en mode interactif |
| `npm run build` | Build de production dans `build/` |
| `npm run lint` | Analyse ESLint de `src/` |
| `npm run docker:build` | Construit l’image `react-devops-app` |
| `npm run docker:run` | Lance l’image sur le port 3000 |
| `npm run docker:compose` | Démarre l’application et Prometheus |

---

## Docker et monitoring

### Depuis l’image publiée

```bash
docker run -d -p 3000:80 --name react-devops-app bluekayn11/react-devops-app:latest
```

### Build local et stack complète

```bash
docker compose up -d --build
```

| Service | URL |
| --- | --- |
| Application (Nginx) | http://localhost:3000 |
| Prometheus | http://localhost:9090 |

La configuration de Prometheus se trouve dans `prometheus.yml` (intervalle de collecte de 15 s).

---

## État du dépôt

Le `Dockerfile` copie `nginx/nginx.conf`, qui n’est pas versionné : `docker build` échoue tant que ce fichier n’est pas ajouté. Un exemple minimal qui sert l’application et répond au healthcheck :

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /health {
        access_log off;
        return 200 "ok\n";
    }
}
```

Le pipeline GitHub Actions (tests, build et push vers Docker Hub) n’est pas non plus présent dans le dépôt. Le projet [todo-cicd-app](https://github.com/JENNAH-IMAD/todo-cicd-app) contient un workflow complet qui peut servir de base.

---

## Structure du projet

```text
react-devops-project/
├── public/              # index.html, manifest, robots.txt
├── src/
│   ├── App.js           # Composant principal
│   ├── App.test.js      # Test unitaire
│   └── index.js
├── Dockerfile           # Build Node puis service Nginx
├── docker-compose.yml   # Application + Prometheus
├── prometheus.yml       # Cibles de collecte
└── package.json
```

---

## Auteur

**Imad Jennah** · [GitHub](https://github.com/JENNAH-IMAD) · [LinkedIn](https://www.linkedin.com/in/imad-jennah/)
