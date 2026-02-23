# Architecture des Agents IA AXEL

## 1. Vue d'ensemble
Le système AXEL utilise des agents IA pour optimiser la mise en relation, la tarification dynamique et l'assistance utilisateur.

## 2. Agent de Tarification Dynamique (Pricing Agent)
- **Rôle** : Calculer les tarifs en temps réel.
- **Entrées** :
    - Distance (Haversine)
    - Conditions météo (API Weather)
    - Demande actuelle (Densité de courses)
- **Algorithme** :
    - Base : 5000 FCFA + (Distance * 4000)
    - Surcharge Météo : +20% si pluie/orage.
    - Commission : 12% VTC / 8% Taxi.

## 3. Agent de Matching (Dispatch Agent)
- **Rôle** : Assigner la meilleure course au meilleur chauffeur.
- **Logique** : Priorité au chauffeur le plus proche avec la meilleure note (Rating).

## 4. Agent d'Audit de Sécurité (GLM-Audit)
- **Rôle** : Surveiller les comportements suspects.
- **Actions** :
    - Détection de tentatives de paiement échouées répétées.
    - Vérification des changements de statut de course inhabituels.
    - Logging systématique dans `auditLog`.
