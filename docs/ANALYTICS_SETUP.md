# Suivi de fréquentation Supabase

## 1. Exécuter le SQL

Dans le tableau de bord Supabase, ouvrez **SQL Editor**, collez le contenu de [`20261218092000_visit_analytics.sql`](../supabase/migrations/20261218092000_visit_analytics.sql), puis exécutez-le. Le projet doit déjà contenir `public.admin_users` et `public.is_admin_user()` (créés par les migrations d’administration existantes).

La migration crée les tables `visits` et `events`, leurs règles RLS, les vues statistiques, la fonction de fin de visite et l’abonnement Realtime. Elle ne modifie ni ne supprime l’ancienne table `site_visits`; les anciennes statistiques quotidiennes ne sont pas importées, car elles ne contiennent ni page, ni source, ni événement.

Les visiteurs peuvent insérer des visites et événements. Les requêtes directes `UPDATE` et `DELETE` ne sont pas accordées. Une fonction RPC limitée permet uniquement au navigateur qui connaît son UUID de visite et son `session_id` aléatoire de compléter la durée, la localisation et le dernier signal de présence. La lecture des données et statistiques passe par les policies `public.is_admin_user()`.

## 2. Variables d’environnement

Aucune nouvelle variable n’est nécessaire. Dans `.env.local`, configurez les valeurs publiques déjà utilisées par le projet :

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-or-anon-key>
```

Ne mettez jamais une clé `service_role` ou une clé secrète dans une variable `VITE_*`.

## 3. Créer l’accès administrateur

1. Dans Supabase, ouvrez **Authentication → Users → Add user** et créez votre compte avec votre e-mail et un mot de passe unique. Confirmez l’adresse si l’option est activée.
2. Dans **SQL Editor**, ajoutez uniquement cet utilisateur à la liste d’administration (remplacez l’adresse) :

   ```sql
   insert into public.admin_users (user_id)
   select id
   from auth.users
   where lower(email) = lower('vous@example.com')
   on conflict (user_id) do nothing;
   ```

3. Connectez-vous sur `/ae9` avec ce compte. La page et les policies Supabase vérifient toutes deux sa présence dans `admin_users`.

## 4. Tester

1. Lancez `npm run dev`, ouvrez une page publique dans une fenêtre privée, puis naviguez vers une autre route ou fermez l’onglet. Une ligne `visits` est créée à l’arrivée; la durée est complétée lors du changement de page, du passage en arrière-plan ou de la fermeture.
2. Cliquez sur les liens CV, e-mail, WhatsApp, contact ou projet, puis envoyez le formulaire pour alimenter `events`.
3. Connectez-vous à `/ae9` et ouvrez **Fréquentation**. Testez les périodes, les dates personnalisées, l’actualisation, la présence temps réel (5 minutes) et l’export CSV.
4. Pour exclure vos visites sur cet appareil, définissez dans la console du navigateur `localStorage.setItem('portfolio-analytics-exclude', 'true')`. Pour réactiver le suivi, utilisez `localStorage.removeItem('portfolio-analytics-exclude')`.
5. Vérifiez que les requêtes anonymes `SELECT`, `UPDATE` et `DELETE` sur `visits` et `events` sont refusées. Le compte ajouté à `admin_users` doit pouvoir lire les vues et exporter les visites.

Le pays et la ville approximatifs sont demandés à `ipapi.co` sans adresse IP dans le schéma Supabase; cette requête ne bloque pas la page et ses erreurs sont ignorées. La géolocalisation peut être absente si le service est indisponible ou limité. Les visites des bots évidents, de l’espace `/ae9` et des navigateurs avec l’option d’exclusion activée ne sont pas comptées.
