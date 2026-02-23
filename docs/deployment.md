# Guide de Déploiement AXEL

## Prérequis
- Node.js 18+
- Base de données PostgreSQL (ou MySQL, compatible Prisma)
- Provider d'authentification (NextAuth)

## Installation Locale
1. Cloner le repository
2. `npm install`
3. Configurer le fichier `.env` à partir de `.env.example`
4. `npx prisma db push`
5. `npm run dev`

## Déploiement en Production
Le projet est configuré pour un déploiement "Standalone" (optimisé pour Docker/Kubernetes).

### 1. Build
```bash
npm run build
```

### 2. Variables d'Environnement
Assurez-vous que les variables suivantes sont définies en production :
- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `ENCRYPTION_KEY` (32 bytes hex)

### 3. Execution
```bash
node .next/standalone/server.js
```

## Monitoring
Le système expose un endpoint de santé :
- `GET /api/health`
