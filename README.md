# 🚀 Mini Projet React DevOps avec Docker & CI/CD

## 📋 Vue d'ensemble du projet

Ce projet démontre une mise en œuvre complète d'un pipeline DevOps autour d'une application React.

---

## 🏗️ Architecture DevOps

```
Code → Build → Test → Release → Deploy → Operate → Monitor
```

---

## 📁 Structure du Projet

```
react-devops-project/
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── src/
│   ├── App.js
│   ├── App.test.js
│   ├── index.js
│   └── index.css
├── public/
│   └── index.html
├── nginx/
│   └── nginx.conf
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── package.json
├── prometheus.yml
└── README.md
```

---

## 🔧 Technologies par Étape DevOps

### 1️⃣ CODE – Développement

- React 18, Git/GitHub, VS Code, ESLint/Prettier
- Fichier principal : `src/App.js`

```jsx
import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [count, setCount] = useState(0);
  const [health, setHealth] = useState('checking...');

  useEffect(() => {
    fetch('/health')
      .then(res => res.json())
      .then(data => setHealth(data.status))
      .catch(() => setHealth('error'));
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>🚀 DevOps React App</h1>
        <p>
          Health Status:{' '}
          <span className={health === 'ok' ? 'green' : 'red'}>{health}</span>
        </p>
        <div className="counter">
          <h2>Counter: {count}</h2>
          <button onClick={() => setCount(count + 1)}>Increment</button>
          <button onClick={() => setCount(0)}>Reset</button>
        </div>
        <div className="info">
          <p>Version: 1.0.0</p>
          <p>Environment: {process.env.NODE_ENV}</p>
        </div>
      </header>
    </div>
  );
}

export default App;
```

### 2️⃣ BUILD – Construction

- Webpack (CRA), Node.js 18+, Docker
- Fichier : `Dockerfile`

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

- `docker-compose.yml` orchestre l'app et Prometheus :

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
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

volumes:
  app-logs:
  prometheus-data:

networks:
  devops-network:
    driver: bridge
```

### 3️⃣ TEST – Tests Automatisés

- Jest + React Testing Library via `src/App.test.js`
- Scripts `npm test`, `npm run lint`

### 4️⃣ RELEASE – Gestion des Versions

- Tags Git, SemVer, Docker Hub

```bash
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0
docker build -t yourusername/react-devops-app:v1.0.0 .
docker tag yourusername/react-devops-app:v1.0.0 yourusername/react-devops-app:latest
docker push yourusername/react-devops-app:v1.0.0
docker push yourusername/react-devops-app:latest
```

### 5️⃣ DEPLOY – Déploiement

- GitHub Actions, Docker Compose, Kubernetes (optionnel)
- Pipeline `ci-cd.yml` :

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

env:
  NODE_VERSION: '18'
  DOCKER_IMAGE: react-devops-app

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
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      - uses: docker/build-push-action@v4
        with:
          context: .
          push: true
          tags: |
            ${{ secrets.DOCKER_USERNAME }}/${{ env.DOCKER_IMAGE }}:latest
            ${{ secrets.DOCKER_USERNAME }}/${{ env.DOCKER_IMAGE }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to server
        run: |
          echo "Déploiement sur le serveur de production"
          # ssh user@server 'cd /app && docker-compose pull && docker-compose up -d'
      - run: echo "🎉 Déploiement réussi!"
```

### 6️⃣ OPERATE – Opérations

- Docker Compose, Nginx, Portainer
- `nginx/nginx.conf` :

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    access_log /var/log/nginx/access.log;
    error_log /var/log/nginx/error.log;

    location /health {
        access_log off;
        return 200 '{"status":"ok","timestamp":"$time_iso8601"}';
        add_header Content-Type application/json;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 7️⃣ MONITOR – Surveillance

- Prometheus, Grafana, `docker stats`, logs centralisés
- `prometheus.yml` :

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'nginx'
    static_configs:
      - targets: ['app:80']
  - job_name: 'docker'
    static_configs:
      - targets: ['localhost:9323']
```

---

## 🚀 Guide de Démarrage

### Prérequis

```bash
node >= 18
npm >= 9
docker >= 20
docker-compose >= 2
git
```

### Installation Locale

```bash
git clone https://github.com/yourusername/react-devops-project.git
cd react-devops-project
npm install
npm start
npm test
```

### Déploiement avec Docker

```bash
docker build -t react-devops-app .
docker run -d -p 3000:80 --name react-app react-devops-app
# ou
docker-compose up -d
curl http://localhost:3000/health
```

---

## 🔄 Workflow DevOps Complet

1. Développement : `git checkout -b feature/...`, modifications, `npm start`
2. Tests : `npm test`, `npm run lint`
3. Build/Commit : `git add . && git commit -m "feat: ..."`
4. Pull Request : revue + CI
5. Merge & Déploiement : merge sur `main`, pipeline déploie
6. Monitoring : `docker-compose logs -f`, `curl /health`

---

## 📊 Métriques à Surveiller

- Disponibilité, performance, taux d'erreur, ressources, trafic

---

## 🔐 GitHub Secrets

```
DOCKER_USERNAME
DOCKER_PASSWORD
```

---

## 📈 Améliorations Futures

Kubernetes, Terraform, ArgoCD, ELK, Grafana, SonarQube, Vault.

---

## 🐛 Dépannage

- Container KO : `docker-compose logs app`
- Tests KO : `npm test -- --verbose`
- Build KO : `docker build --no-cache -t react-devops-app .`

---

## 📚 Ressources

- [Docker](https://docs.docker.com/)
- [GitHub Actions](https://docs.github.com/en/actions)
- [React](https://react.dev/)
- [DevOps Practices](https://www.atlassian.com/devops)

Créé avec ❤️ pour apprendre DevOps.
