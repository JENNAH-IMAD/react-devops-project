# 🚀 React DevOps Project – Docker & CI/CD

Application React 18 bâtie pour illustrer un pipeline DevOps complet : code → build → test → release → déploiement → opérations → monitoring. Le projet montre comment passer d’un simple composant React à une image Docker publiée sur Docker Hub et déployée automatiquement via GitHub Actions.

![Résultat UI](src/assets/Result.png)

---

## 🧱 Architecture & Stack

```
Code → Build → Test → Release → Deploy → Operate → Monitor
```

| Étape | Outils | Détails |
|-------|--------|---------|
| CODE | React 18, ESLint, Jest | UI compteur + health-check |
| BUILD | Node 18, Docker multi-stage | Build CRA → Nginx |
| TEST | Jest, React Testing Library, GitHub Actions | tests unitaires + coverage |
| RELEASE | Git tags, Docker Hub (`bluekayn11/react-devops-app`) | versionnement et publication |
| DEPLOY | GitHub Actions, docker/build-push-action | push automatique des images |
| OPERATE | Docker Compose, Nginx | service web + journaux |
| MONITOR | Prometheus | métriques /health et container |

Structure :
```
react-devops-project/
├── .github/workflows/ci-cd.yml   # pipeline CI/CD
├── src/                          # app React + tests
├── nginx/nginx.conf              # reverse proxy
├── docker-compose.yml            # app + Prometheus
├── Dockerfile                    # build multi-stage
├── prometheus.yml                # scraping targets
├── src/assets/*.png              # captures d'écran
└── README.md
```

---

## ✨ Fonctionnalités principales
- Compteur interactif (increment/reset) + affichage de l’environnement.
- Health-check `/health` servi par Nginx pour les probes Docker/Prometheus.
- Tests automatisés exécutés dans GitHub Actions.
- Build Docker multi-stage (Node → Nginx) + publication sur Docker Hub.
- Monitoring léger via Prometheus (`app:80` + métriques Docker).

---

## 🧪 Tests & Qualité
```bash
npm install
npm test
npm run lint
```
![GitHub Actions](src/assets/github.png)

---

## 🐳 Build & Docker

### Dockerfile (extrait)
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --no-verbose --tries=1 --spider http://localhost/health || exit 1
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose
```yaml
services:
  app:
    build: .
    container_name: react-devops-app
    ports:
      - "3000:80"
    volumes:
      - app-logs:/var/log/nginx
    environment:
      - NODE_ENV=production
    restart: unless-stopped
    networks:
      - devops-network

  prometheus:
    image: prom/prometheus:latest
    container_name: prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus-data:/prometheus
    networks:
      - devops-network
```

![Docker Desktop](src/assets/dockerdesktop.png)

---

## ⚙️ CI/CD Pipeline (GitHub Actions)
```yaml
env:
  NODE_VERSION: '18'
  DOCKER_IMAGE: react-devops-app
  DOCKER_USERNAME: bluekayn11

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      - run: npm ci
      - run: npm test
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
      - run: npm run lint

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: docker/setup-buildx-action@v2
      - uses: docker/login-action@v2
        with:
          username: ${{ env.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      - uses: docker/build-push-action@v4
        with:
          context: .
          push: true
          tags: |
            ${{ env.DOCKER_USERNAME }}/${{ env.DOCKER_IMAGE }}:latest
            ${{ env.DOCKER_USERNAME }}/${{ env.DOCKER_IMAGE }}:${{ github.sha }}

  deploy:
    needs: build
    if: github.ref == 'refs/heads/main'
    steps:
      - run: echo "Déploiement réalisé (exemple SSH-prod)"
```

Secrets requis :
- `DOCKER_USERNAME = bluekayn11`
- `DOCKER_PASSWORD = <token Docker Hub>`

---

## 🚀 Lancer le projet

### 1. Prérequis
```
node >= 18
npm >= 9
docker >= 20
docker-compose >= 2
git
```

### 2. Mode développeur (npm)
```bash
git clone https://github.com/bluekayn11/react-devops-project.git
cd react-devops-project
npm install
npm start            # http://localhost:3000
npm test             # lancer la suite Jest
```

### 3. Build & run local via Docker
```bash
docker build -t bluekayn11/react-devops-app .
docker run -d -p 3000:80 --name react-devops-app bluekayn11/react-devops-app
curl http://localhost:3000/health
```

### 4. Stack complète via Docker Compose
```bash
docker-compose up -d
curl http://localhost:3000/health
curl http://localhost:9090/-/ready
docker-compose logs -f app
```

### 5. Utiliser directement l’image Docker Hub
```bash
docker pull bluekayn11/react-devops-app:latest
docker run -d -p 3000:80 --name react-devops-app bluekayn11/react-devops-app:latest
```
Cela permet de déployer l’application sans cloner le repo.

### 6. Nettoyage complet
```bash
docker-compose down --volumes
docker rm -f react-devops-app prometheus 2>/dev/null || true
docker volume rm react-devops-project_app-logs react-devops-project_prometheus-data 2>/dev/null || true
docker network rm react-devops-project_devops-network 2>/dev/null || true
```

---

## 🌡️ Monitoring
- Endpoint `/health` exposé par Nginx (utilisé par Docker HEALTHCHECK).
- Prometheus scrape `app:80` et `docker` metrics (`prometheus.yml`).
- Commandes utiles :
  ```bash
  docker stats
  docker-compose logs -f app
  curl http://localhost:3000/health
  ```
- Interface Prometheus : `http://localhost:9090` (URL de requête partagée dans l’app).

---

## 🔄 Workflow DevOps
1. Création de branche : `git checkout -b feature/xxx`
2. Développement + tests (npm, Jest, ESLint)
3. Build Docker local (optionnel) et `docker-compose up`
4. Commit + push → GitHub Actions (tests + build + push image)
5. Déploiement (exemple : serveur distant via SSH)
6. Monitoring & logs via Prometheus / Docker Desktop

---

## 📦 Release & Publication sur Docker Hub
```bash
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0

docker build -t bluekayn11/react-devops-app:v1.0.0 .
docker tag bluekayn11/react-devops-app:v1.0.0 bluekayn11/react-devops-app:latest
docker push bluekayn11/react-devops-app:v1.0.0
docker push bluekayn11/react-devops-app:latest
```

---

## 🛠️ Dépannage rapide
- Build npm échoue (`web-vitals`) → `npm install web-vitals --save`.
- Port déjà utilisé → `docker rm -f react-devops-app` puis relancer.
- Container ne démarre pas → `docker-compose logs app`.
- Nettoyage complet → section “Nettoyage” ci-dessus.

---

## 📚 Ressources
- [React Documentation](https://react.dev/)
- [Docker Documentation](https://docs.docker.com/)
- [GitHub Actions](https://docs.github.com/en/actions)
- [Prometheus](https://prometheus.io/docs/introduction/overview/)

Créé avec ❤️ pour apprendre et pratiquer DevOps. Bonne exploration !
