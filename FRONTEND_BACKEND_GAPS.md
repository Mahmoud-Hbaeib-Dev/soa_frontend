# Frontend vs Backend — Alignement

Comparaison du frontend (`frontend/`) avec le backend (`MaybadalIlMoodKenIlFood/`).  
Dernière mise à jour : tout le backend est couvert côté frontend.

## Backend (Gateway routes) → Frontend

| Backend | Frontend |
|---------|----------|
| **Menu (8080)** | |
| `GET/POST/PUT /api/categories/**` | ✅ categories.getActive, getInactive, getById, add, update, updateArchive |
| `GET/POST/PUT /api/plats/**` | ✅ plats.getActive, getInactive, getByCategorie, getById, add, update, updateArchive |
| `GET/POST/PUT /api/supplements/**` | ✅ supplements.getActive, getInactive, getById, add, update, updateArchive |
| `GET/POST/PUT /api/supplements-plats/**` | ✅ supplementsPlats.getByPlat, getActiveByPlat, add, updateArchive — Admin « Menu » : section « Suppléments par plat » |
| **Paramétrage (8081)** | |
| `GET/POST/PUT /api/caisses/**` | ✅ admin.caisses.list, add, update — Admin « Paramétrage » |
| `GET/POST/PUT /api/parameters/**` | ✅ admin.parameters.list, add, update — Admin « Paramétrage » |
| `GET/POST/PUT /api/non-disponibilites/**` | ✅ admin.nonDisponibilites.list, add, update — Admin « Paramétrage » |
| **Commande (8082)** | |
| `POST/GET /api/clients/**`, login, active, inactive, archive, update | ✅ clients.register, login, getById, getActive, getInactive, update, updateArchive ; admin.clients.list (peut 401 si backend exige JWT) |
| `GET/POST/PUT /api/commandes/**` | ✅ commandes.create, getAll, getById, updateEtat (JWT) ; admin.commandes.list, updateEtat (Basic, peut 401) — Admin « Commandes » |
| **Communication (3000)** | |
| `POST/GET/GET:id/PUT etat/:id /api/contact/**` | ✅ contact.send, list, getById, updateEtat — Admin « Contact » |
| `GET/POST /api/avis/**`, `PUT /api/avis/archive/:id` | ✅ avis.list, add, updateArchive — Accueil (section Avis + formulaire) ; Admin « Avis » |

## Pages / fonctionnalités

- **Accueil** : section Avis (liste + formulaire « Laisser un avis »).
- **Menu** : categories, plats, supplements (affichage + « Charger des exemples »). Suppléments par plat gérés en Admin.
- **Contact** : formulaire (email, sujet, contenue) → `contact.send`.
- **Admin** : onglets Paramétrage (Caisses, Paramètres, Non-disponibilités avec CRUD), Menu (Catégories, Plats, Suppléments + Suppléments par plat), Commandes (liste + changement d’état), Contact (messages + « Marquer traité »), Avis (liste + Archiver), Clients (liste ; peut 401 si backend exige JWT admin).

## Points techniques

- **Contact** : route backend `/api/contact` (pas `/api/contacts`). Champ message = `contenue`.
- **Avis** : `archive` est un nombre côté backend ; frontend envoie `{ archive: true }` pour archiver.
- **Commandes / Clients (admin)** : le commande-service exige un JWT client pour `/api/commandes` et `/api/clients`. Les appels admin en Basic auth peuvent renvoyer 401 ; un message explicatif s’affiche dans l’admin.

## Résumé

Tous les endpoints du backend (Menu, Paramétrage, Commande, Communication) ont un équivalent dans le frontend. Les seules limitations possibles sont l’authentification admin pour Commandes et Clients (à configurer côté backend si besoin).
