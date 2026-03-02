# Procédure de Rollback AXEL

En cas de déploiement défectueux en Production, suivez cette procédure pour restaurer le service.

## 1. Détecter l'incident
- Erreurs `5xx` > 5% sur 1 minute.
- Latence moyenne > 2000ms.
- Alertes de sécurité critiques.

## 2. Rollback Code (Instantané)
Si vous utilisez Docker/K8s ou une plateforme type Vercel/Railway :
1. Allez dans l'historique des déploiements.
2. Sélectionnez la version précédente stable (N-1).
3. Cliquez sur **Redéployer** ou **Rollback**.

Via Git (manuel) :
```bash
git revert HEAD
git push origin main
```

## 3. Rollback Base de Données (Si nécessaire)
**Attention :** À n'utiliser que si le schéma de la base de données est incompatible avec le code N-1.
1. Localiser la dernière sauvegarde stable (ex: `backups/axel_db_20260208_120000.sql`).
2. Restaurer la base :
```bash
psql $DATABASE_URL < backups/axel_db_XXXX.sql
```

## 4. Post-Mortem
Une fois le service rétabli :
1. Analyser les logs Winston (`logs/error.log`).
2. Identifier la cause racine.
3. Corriger en Staging avant toute nouvelle tentative de push en Main.
