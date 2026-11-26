# Glossaire d’anglais — BTS SIO

Site de révision pour l’oral E2, session 2026. Il rassemble 13 fiches thématiques, dont 6 sur l’IA, avec un glossaire, des flashcards, un quiz et un entraînement oral chronométré. La progression est enregistrée dans le navigateur.

## Développement

Avec Node.js 22.12 ou supérieur, installez les dépendances avec `npm ci`.

```powershell
portly status
portly temp 'npm run dev' --path (Get-Location).Path --timeout 30m
```

## Production

Le site est hébergé sur Cloudflare Workers avec des fichiers statiques.

```powershell
portly temp 'npm run build' --path (Get-Location).Path --timeout 30m
```

Attendez la fin du build avec `portly wait <job-id>`, puis déployez depuis le compte Cloudflare qui gère le domaine.

```powershell
npx wrangler deploy
```
