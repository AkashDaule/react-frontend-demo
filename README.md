# React Frontend — User Management Demo

A React frontend app with Docker, GitHub Actions CI/CD, and Render deployment.
Uses **GitHub Container Registry (ghcr.io)** — no Docker Hub account needed!

---

## Table of Contents

- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Docker Setup](#docker-setup)
- [Docker Commands Reference](#docker-commands-reference)
- [Docker Compose](#docker-compose)
- [CI/CD with GitHub Actions](#cicd-with-github-actions)
- [GitHub Secrets Setup](#github-secrets-setup)
- [Render Setup](#render-setup)

---

## Project Structure

```
react-frontend-demo/
├── src/
│   └── App.js                      # Main React UI component
├── public/
│   └── index.html
├── .github/
│   └── workflows/
│       └── ci-cd.yml               # GitHub Actions CI/CD pipeline
├── .dockerignore
├── .gitignore
├── docker-compose.yml
├── Dockerfile
└── package.json
```

---

## Prerequisites

Make sure you have these installed:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | 18+ | https://nodejs.org |
| Docker Desktop | Latest | https://www.docker.com/products/docker-desktop |
| Git | Latest | https://git-scm.com |

Verify installations:

```bash
node -v
docker -v
docker compose version
git -v
```

---

## Docker Setup

### Step 1 — Understand the Dockerfile

```dockerfile
# Stage 1 — Build React App
FROM node:18-alpine AS build    # Node image to build the app

WORKDIR /app
COPY package*.json ./
RUN npm install                 # Install all dependencies
COPY . .
RUN npm run build               # Build production files into /app/build

# Stage 2 — Serve with Nginx
FROM nginx:alpine               # Lightweight web server (~25MB)

COPY --from=build /app/build /usr/share/nginx/html   # Copy built files
EXPOSE 80                       # Nginx serves on port 80
CMD ["nginx", "-g", "daemon off;"]
```

### Step 2 — Build the Docker Image

```bash
# Basic build
docker build -t react-frontend .

# Build with a specific tag/version
docker build -t react-frontend:1.0.0 .

# Build with multiple tags
docker build -t react-frontend:latest -t react-frontend:1.0.0 .
```

### Step 3 — Run the Container

```bash
# Run the container
docker run -d \
  --name react-frontend \
  -p 3000:80 \
  react-frontend
```

### Step 4 — Verify It Is Running

```bash
# Check running containers
docker ps

# Open in browser
open http://localhost:3000
# Expected: React app loads with User Management UI
```

---

## Docker Commands Reference

### Image Commands

```bash
# Build image
docker build -t react-frontend .

# List all images
docker images

# Remove an image
docker rmi react-frontend

# Remove all unused images
docker image prune -a

# Tag an existing image
docker tag react-frontend:latest react-frontend:1.0.0

# Push image to GitHub Container Registry
docker tag react-frontend:latest ghcr.io/<github-username>/react-frontend:latest
docker push ghcr.io/<github-username>/react-frontend:latest
```

### Container Commands

```bash
# Run container in background (detached)
docker run -d --name react-frontend -p 3000:80 react-frontend

# Run container in foreground (see logs live)
docker run --name react-frontend -p 3000:80 react-frontend

# Stop a container
docker stop react-frontend

# Start a stopped container
docker start react-frontend

# Restart a container
docker restart react-frontend

# Remove a container (must be stopped first)
docker rm react-frontend

# Force remove a running container
docker rm -f react-frontend

# List running containers
docker ps

# List all containers (including stopped)
docker ps -a
```

### Logs and Debugging

```bash
# View container logs
docker logs react-frontend

# Follow logs in real time
docker logs -f react-frontend

# View last 50 lines of logs
docker logs --tail 50 react-frontend

# Open a shell inside the running container
docker exec -it react-frontend sh

# Inspect container details (IP, mounts, etc.)
docker inspect react-frontend

# View resource usage (CPU, memory)
docker stats react-frontend
```

### Cleanup Commands

```bash
# Remove all stopped containers
docker container prune

# Remove all unused images
docker image prune -a

# Remove everything unused (containers, images, networks, cache)
docker system prune -a

# Check disk usage
docker system df
```

---

## Docker Compose

`docker-compose.yml` lets you start the app with a single command.

```yaml
version: "3.9"

services:
  frontend:
    build: .
    ports:
      - "3000:80"
    restart: unless-stopped
```

### Docker Compose Commands

```bash
# Build and start the app
docker compose up --build

# Start in background (detached)
docker compose up --build -d

# Stop the app
docker compose down

# View logs
docker compose logs

# Follow logs in real time
docker compose logs -f

# Rebuild without cache
docker compose build --no-cache

# Check running services
docker compose ps
```

---

## CI/CD with GitHub Actions

The pipeline lives in [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml).

### How It Works

```
Push code to GitHub
        │
        ▼
┌─────────────────────────────────────────────┐
│           GitHub Actions Triggers            │
│  • Push to main  → build + push + deploy    │
│  • Pull Request  → build only (no push)     │
└─────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────┐
│         Job 1: build-and-push               │
│  1. Checkout code                           │
│  2. Login to GitHub Container Registry      │
│  3. Build Docker image                      │
│  4. Push image → ghcr.io/<repo>:latest      │
└─────────────────────────────────────────────┘
        │
        ▼  (only on push to main)
┌─────────────────────────────────────────────┐
│         Job 2: deploy                       │
│  1. Trigger Render Deploy Hook              │
│  2. Render pulls latest image from ghcr.io  │
│  3. Old container replaced by new one       │
│  4. React app is LIVE on Render 🚀          │
└─────────────────────────────────────────────┘
```

### Pipeline File Explained

```yaml
on:
  push:
    branches: [main]       # Triggers full pipeline (build + push + deploy)
  pull_request:
    branches: [main]       # Triggers build only (no deploy)

jobs:
  build-and-push:
    - actions/checkout@v4            # Pull source code
    - docker/login-action@v3         # Login to ghcr.io using GITHUB_TOKEN
    - docker/metadata-action@v5      # Auto-generate image tags (latest, branch, sha)
    - docker/build-push-action@v5    # Build and push the image

  deploy:
    needs: build-and-push            # Waits for image to be pushed first
    - curl POST to RENDER_DEPLOY_HOOK # Tells Render to pull latest image
```

### Image Tags Generated Automatically

| Event | Tags Applied |
|-------|-------------|
| Push to `main` | `latest`, `main`, `sha-<commit>` |
| Push to other branch | `<branch-name>`, `sha-<commit>` |
| Pull Request | image built but NOT pushed |

---

## GitHub Secrets Setup

Go to: **GitHub → Your Repo → Settings → Secrets and variables → Actions → New repository secret**

| Secret Name | Description | Example |
|-------------|-------------|---------|
| `RENDER_DEPLOY_HOOK` | Render deploy hook URL | `https://api.render.com/deploy/srv-xxx?key=xxx` |

> `GITHUB_TOKEN` is provided **automatically** by GitHub — you do NOT need to add it.

---

## Render Setup

### Step 1 — Create Render Web Service

```
Render → New → Web Service
→ "Deploy an existing image from a registry"
→ Image URL: ghcr.io/<your-github-username>/<your-repo>/react-frontend:latest
→ Click Deploy (first time manual)
```

### Step 2 — Get Deploy Hook URL

```
Render Service → Settings → Deploy Hook → Copy URL
→ Add it as RENDER_DEPLOY_HOOK secret in GitHub
```

### Step 3 — Make Image Public on GitHub

```
GitHub → Your Repo → Packages → react-frontend
→ Package Settings → Change visibility → Public
```

> Render needs to pull the image — making it public avoids auth setup.

---

## Quick Start (Local with Docker)

```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/react-frontend-demo.git
cd react-frontend-demo

# 2. Build and run with Docker Compose
docker compose up --build

# 3. Open in browser
open http://localhost:3000
```

---

## Git Steps — Push to GitHub

```bash
# 1. Initialize git (if not done)
git init

# 2. Add all files
git add .

# 3. Commit
git commit -m "initial react frontend with docker and cicd"

# 4. Add remote origin
git remote add origin https://github.com/<your-username>/react-frontend-demo.git

# 5. Push to main
git branch -M main
git push -u origin main
```

After push → GitHub Actions triggers automatically → Image pushed to ghcr.io → Render redeploys → App is LIVE! ✅
