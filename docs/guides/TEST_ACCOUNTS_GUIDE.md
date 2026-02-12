# 🚗 AXEL - Guide des Comptes de Test

## 📋 Table des Matières
1. [Comptes Clients](#comptes-clients)
2. [Comptes Chauffeurs VTC](#comptes-chauffeurs-vtc)
3. [Comptes Chauffeurs Taxi](#comptes-chauffeurs-taxi)
4. [Instructions de Test](#instructions-de-test)
5. [Accès à l'Interface](#accès-à-linterface)

---

## 👤 Comptes Clients

### Compte Client 1
- **Email:** `client.test.1@axel.sn`
- **Mot de passe:** `test123`
- **Nom:** Fatou Diop
- **Téléphone:** +221 77 111 22 33
- **Points de fidélité:** 100
- **Total de trajets:** 5

### Compte Client 2
- **Email:** `client.test.2@axel.sn`
- **Mot de passe:** `test123`
- **Nom:** Moussa Sene
- **Téléphone:** +221 77 222 33 44
- **Points de fidélité:** 100
- **Total de trajets:** 5

### Compte Client 3
- **Email:** `client.test.3@axel.sn`
- **Mot de passe:** `test123`
- **Nom:** Awa Ndiaye
- **Téléphone:** +221 78 111 22 33
- **Points de fidélité:** 100
- **Total de trajets:** 5

---

## 🚗 Comptes Chauffeurs VTC

### Chauffeur VTC 1
- **Email:** `driver.vtc.1@axel.sn`
- **Mot de passe:** `test123`
- **Nom:** Babacar Fall
- **Téléphone:** +221 77 333 44 55
- **Type de véhicule:** VTC_AXEL
- **Plaque:** DK 4567 AB
- **Modèle:** Toyota Corolla
- **Couleur:** Blanc
- **Statut:** OFFLINE
- **Rating:** 4.5
- **Total de trajets:** 20
- **Revenus:** 150 000 FCFA
- **Solde disponible:** 100 000 FCFA
- **Solde en attente:** 50 000 FCFA

### Chauffeur VTC 2
- **Email:** `driver.vtc.2@axel.sn`
- **Mot de passe:** `test123`
- **Nom:** Cheikh Diagne
- **Téléphone:** +221 77 444 55 66
- **Type de véhicule:** VTC_AXEL
- **Plaque:** DK 5678 CD
- **Modèle:** Toyota Camry
- **Couleur:** Noir
- **Statut:** OFFLINE
- **Rating:** 4.5
- **Total de trajets:** 20
- **Revenus:** 150 000 FCFA
- **Solde disponible:** 100 000 FCFA
- **Solde en attente:** 50 000 FCFA

### Chauffeur VTC 3
- **Email:** `driver.vtc.3@axel.sn`
- **Mot de passe:** `test123`
- **Nom:** Mamadou Ba
- **Téléphone:** +221 78 333 44 55
- **Type de véhicule:** VTC_AXEL
- **Plaque:** DK 6789 EF
- **Modèle:** Hyundai Accent
- **Couleur:** Gris
- **Statut:** OFFLINE
- **Rating:** 4.5
- **Total de trajets:** 20
- **Revenus:** 150 000 FCFA
- **Solde disponible:** 100 000 FCFA
- **Solde en attente:** 50 000 FCFA

---

## 🚕 Comptes Chauffeurs Taxi

### Chauffeur Taxi 1
- **Email:** `driver.taxi.1@axel.sn`
- **Mot de passe:** `test123`
- **Nom:** Ousmane Ndiaye
- **Téléphone:** +221 77 555 66 77
- **Type de véhicule:** TAXI_JAUNE
- **Plaque:** DK 7890 GH
- **Modèle:** Toyota Noah
- **Couleur:** Jaune
- **Statut:** OFFLINE
- **Rating:** 4.8
- **Total de trajets:** 30
- **Revenus:** 200 000 FCFA
- **Solde disponible:** 150 000 FCFA
- **Solde en attente:** 50 000 FCFA

### Chauffeur Taxi 2
- **Email:** `driver.taxi.2@axel.sn`
- **Mot de passe:** `test123`
- **Nom:** Ibrahima Sarr
- **Téléphone:** +221 77 666 77 88
- **Type de véhicule:** TAXI_JAUNE
- **Plaque:** DK 8901 IJ
- **Modèle:** Toyota Hiace
- **Couleur:** Jaune
- **Statut:** OFFLINE
- **Rating:** 4.8
- **Total de trajets:** 30
- **Revenus:** 200 000 FCFA
- **Solde disponible:** 150 000 FCFA
- **Solde en attente:** 50 000 FCFA

---

## 🧪 Instructions de Test

### Tester l'Inscription avec Données de Test

#### Méthode 1: Bouton "Remplir avec des données de test" (Recommandé)
1. Accédez à la page d'inscription: `/register`
2. Sélectionnez l'onglet **Client** ou **Chauffeur**
3. Cliquez sur le bouton **"⚡ Remplir avec des données de test"** en haut du formulaire
4. Vérifiez que tous les champs sont remplis automatiquement
5. Cliquez sur **"S'inscrire"**
6. Vérifiez que l'inscription réussit et que vous êtes redirigé vers le tableau de bord

#### Méthode 2: Inscription Manuelle
1. Accédez à la page d'inscription: `/register`
2. Sélectionnez l'onglet **Client** ou **Chauffeur**
3. Remplissez manuellement le formulaire avec les données ci-dessus
4. Cliquez sur **"S'inscrire"**
5. Vérifiez que l'inscription réussit

### Tester la Connexion avec Comptes de Test

#### Connexion Client
1. Accédez à la page de connexion: `/login`
2. Utilisez les identifiants d'un des comptes clients:
   - Email: `client.test.1@axel.sn`
   - Mot de passe: `test123`
3. Cliquez sur **"Se connecter"**
4. Vérifiez que vous êtes redirigé vers le tableau de bord client

#### Connexion Chauffeur VTC
1. Accédez à la page de connexion: `/login`
2. Utilisez les identifiants d'un des chauffeurs VTC:
   - Email: `driver.vtc.1@axel.sn`
   - Mot de passe: `test123`
3. Cliquez sur **"Se connecter"**
4. Vérifiez que vous êtes redirigé vers le tableau de bord chauffeur

#### Connexion Chauffeur Taxi
1. Accédez à la page de connexion: `/login`
2. Utilisez les identifiants d'un des chauffeurs Taxi:
   - Email: `driver.taxi.1@axel.sn`
   - Mot de passe: `test123`
3. Cliquez sur **"Se connecter"**
4. Vérifiez que vous êtes redirigé vers le tableau de bord chauffeur

### Scénarios de Test

#### ✅ Scénarios de Succès Attendus
1. **Inscription Client:** Création réussie d'un compte client avec redirection
2. **Inscription Chauffeur VTC:** Création réussie d'un compte chauffeur VTC avec redirection
3. **Inscription Chauffeur Taxi:** Création réussie d'un compte chauffeur Taxi avec redirection
4. **Bouton Test Rapide:** Remplissage automatique correct du formulaire
5. **Auto-Connexion:** Connexion automatique après inscription réussie
6. **Redirection:** Redirection appropriée vers le tableau de bord (Client/Chauffeur)
7. **Stockage Local:** Les données utilisateur sont stockées dans localStorage

#### ⚠️ Scénarios d'Erreur Attendus
1. **Email Existant:** Message "Cet email est déjà utilisé"
2. **Champs Manquants:** Message "Tous les champs sont obligatoires"
3. **Mots de Passe Différents:** Message "Les mots de passe ne correspondent pas"
4. **Mot de Passe Court:** Message "Le mot de passe doit contenir au moins 6 caractères"
5. **Véhicule Manquant (Chauffeur):** Message "Informations véhicule requises pour les chauffeurs"

---

## 🌐 Accès à l'Interface

### Pages Disponibles

| Page | URL | Description |
|------|-----|-------------|
| **Inscription** | `/register` | Page d'inscription avec onglets Client/Chauffeur |
| **Connexion** | `/login` | Page de connexion |
| **Accueil** | `/` | Page principale de l'application |

### Utilisation du Preview Panel

Pour tester l'application:
1. **Ouvrez le Preview Panel** à droite de votre écran
2. **Naviguez vers `/register`** pour tester l'inscription
3. **Ou naviguez vers `/login`** pour tester la connexion
4. **Cliquez sur "Open in New Tab"** au-dessus du Preview Panel pour ouvrir dans un nouvel onglet

---

## 📝 Notes Importantes

### Sécurité
- ⚠️ Ces comptes de test sont pour **l'environnement de développement uniquement**
- ⚠️ **Ne jamais utiliser ces comptes en production**
- ⚠️ Les mots de passe ne sont pas hashés en développement (simplification)

### Données de Test
- Les comptes de test incluent des données réalistes (points de fidélité, trajets, revenus)
- Les chauffeurs ont des historiques de trajets et des soldes pour tester les fonctionnalités
- Les clients ont des points de fidélité et un historique de trajets

### Auto-Complétion
- Le bouton **"⚡ Remplir avec des données de test"** génère des données uniques avec des timestamps
- Chaque clic génère une nouvelle adresse email unique
- Les plaques d'immatriculation sont également uniques

---

## 🔧 Recréation des Comptes de Test

Si vous devez recréer les comptes de test:

```bash
bun run seed_test_accounts.js
```

Ce script va:
1. Créer 3 comptes clients
2. Créer 3 comptes chauffeurs VTC
3. Créer 2 comptes chauffeurs Taxi
4. Afficher les identifiants de connexion

---

## ✅ Checklist de Vérification

Avant de marquer les tests comme terminés, vérifiez:

- [ ] Page d'inscription accessible sans erreur
- [ ] Boutons de test rapide fonctionnels (Client et Chauffeur)
- [ ] Inscription client fonctionne avec données de test
- [ ] Inscription chauffeur VTC fonctionne avec données de test
- [ ] Inscription chauffeur Taxi fonctionne avec données de test
- [ ] Redirection automatique après inscription
- [ ] Connexion avec comptes de test fonctionne
- [ ] Validation des erreurs fonctionne (email en double, champs vides, etc.)
- [ ] Messages toast affichés correctement
- [ ] Données stockées dans localStorage

---

**Mis à jour le:** 2026-01-22
**Version:** 1.0.0
**Plateforme:** AXEL Mobility Platform
