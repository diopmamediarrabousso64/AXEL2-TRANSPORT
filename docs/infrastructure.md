# AXEL Infrastructure & Sécurité Production

## 1. Réseau et Connectivité
- **HTTPS/TLS** : Obligatoire pour toutes les communications. Utiliser Let's Encrypt (Certbot) avec un renouvellement automatique.
- **Pare-feu (WAF)** : 
    - Utiliser **Cloudflare** pour la protection DDoS et le filtrage IP.
    - Configurer des règles pour bloquer les requêtes suspectes (ex: injections SQL, scans de vulnérabilités).
- **Termination SSL** : Effectuée au niveau du Load Balancer ou du reverse proxy (Nginx).

## 2. Base de Données
- **Sauvegardes (Backups)** :
    - Sauvegardes quotidiennes automatiques (voir `scripts/backup-db.sh`).
    - Rétention de 30 jours conseillée.
    - Test de restauration trimestriel obligatoire.
- **Sécurité** : 
    - Accès restreint au VPC ou via White-list IP.
    - Connexion via TLS/SSL uniquement.

## 3. Monitoring et Alertes
- **Logs** : Centralisés via Winston (voir `lib/logger.ts`).
- **Alertes** : Configurer des notifications (Email/Slack/Discord) pour les erreurs `5xx` dépassant un seuil de 1% sur 5 min.
- **Uptime** : Surveillance externe via l'endpoint `/api/health`.

## 4. Stratégie de Mise à Jour
- **Staging** : Tout changement doit être déployé et validé manuellement en environnement de Staging avant la Production.
- **Rollback** : En cas d'échec critique, effectuer un rollback immédiat vers la version précédente via le pipeline CI/CD.
