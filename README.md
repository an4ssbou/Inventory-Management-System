# Inventaire informatique — CHU Mohammed VI d'Oujda

Application web de gestion du matériel informatique d'un service hospitalier : catalogue du matériel, demandes de prêt, validation ou refus par l'administrateur, notifications par e-mail.

> Je l'ai réalisée seul pendant mon stage de mai-juin 2024 au CHU Mohammed VI d'Oujda, de la conception UML au développement. Le code a été publié sur GitHub en juin 2026, d'où un historique court.

**Démo en ligne :** https://inventory-portfolio-demo.onrender.com — données fictives ; les comptes d'essai (équipe et administration) sont affichés sur la page de connexion. Hébergement gratuit : le premier chargement peut prendre jusqu'à une minute.

![Tableau de bord, vu avec le compte de démonstration en lecture seule (données fictives)](.github/capture-tableau-de-bord.png)

## Fonctionnalités

- Authentification JWT et tableau de bord selon le rôle (utilisateur, administrateur).
- Catalogue du matériel avec état de disponibilité.
- Demande de prêt → validation ou refus par l'administrateur → mise à jour de l'état du matériel → e-mail à l'utilisateur.
- Export CSV des demandes.
- Mode démonstration public (branche `portfolio-demo`) : base séparée et fictive, demandes remises à zéro au redémarrage, suppressions, comptes, fichiers et e-mails bloqués par l'API (403).
- Sécurité de base : Helmet, CORS restreint, validation Zod, limitation des tentatives de connexion.

## Stack

| Front | Back |
|---|---|
| React 18, Vite 5, Tailwind CSS, Flowbite React, Material UI, Axios, React Router | Node.js, Express 4, MongoDB, Mongoose 8, JWT, Zod, Nodemailer, Helmet |

Déploiement prévu : front sur Vercel, API sur Render (`render.yaml`), base MongoDB Atlas.

## Mon travail

- Modélisation UML des cas d'utilisation et des données (diagrammes non inclus dans le dépôt).
- Développement du front React et de l'API Express/MongoDB.
- Flux de demande et de validation : `server/Controllers/RequestControllers.js`.

## Lancer en local

Prérequis : Node.js 18+, npm, MongoDB en local ou une chaîne de connexion MongoDB Atlas.

```bash
# API
cd server && cp .env.example .env   # renseigner au minimum MONGO et JWT_SECRET
npm install && npm start            # http://localhost:4000
# Front (autre terminal)
cd client && npm install && npm run dev   # http://localhost:5173
```

Variables principales de `server/.env` (liste complète dans `server/.env.example`) : `MONGO`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN` (origines autorisées par CORS), `EMAIL` et `EMAIL_APP_PASSWORD` (envoi des e-mails), `ALLOW_PUBLIC_SIGNUP`.
Côté front (`client/.env`) : `VITE_API_BASE_URL`, et en option `VITE_DEMO_EMAIL` / `VITE_DEMO_PASSWORD` pour afficher les identifiants de démonstration sur la page de connexion.

Ne jamais versionner de vrai fichier `.env`.

Contrôles : `cd client && npm run lint && npm run build` ; `cd server && npm audit`.

## Déploiement

- **API sur Render** : service web avec `server` comme dossier racine (ou le blueprint `render.yaml`) ; variables de `server/.env.example`, avec `MONGO` vers MongoDB Atlas et `CLIENT_ORIGIN` limité à l'URL du front.
- **Front sur Vercel** : dossier racine `client`, commande `npm run build`, sortie `dist`, variable `VITE_API_BASE_URL` = URL de l'API.
- **Premier administrateur** : si la base est vide, définir temporairement `BOOTSTRAP_ADMIN_TOKEN`, appeler `POST /api/bootstrap-admin` avec l'en-tête `x-bootstrap-token`, puis retirer la variable et redéployer. L'appel est refusé si un administrateur existe déjà.
- **Compte de démonstration** : `cd server && MONGO=… DEMO_EMAIL=… DEMO_PASSWORD=… node scripts/create-demo-user.js` (mot de passe de 8 caractères minimum ; le script crée ou met à jour l'utilisateur `Démo`).

## Limites connues

- Pas de tests automatisés.
- Hébergement gratuit : l'API peut mettre du temps à répondre au premier appel.
