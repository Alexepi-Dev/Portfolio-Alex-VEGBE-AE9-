-- Migration : plafonner les scores soumis dans game_scores (entre 0 et 2000)
-- Déduit du maximum réaliste dans src/pages/AnagramGame.jsx et src/data/words.js :
-- 1 passage complet du dictionnaire FR (214 mots) = 1330 pts, EN (202 mots) = 1297 pts.

drop policy if exists "Anyone can submit game scores" on public.game_scores;

create policy "Anyone can submit game scores"
  on public.game_scores for insert
  to anon, authenticated
  with check (
    char_length(btrim(player_name)) between 1 and 24
    and score between 0 and 2000
    and language in ('fr', 'en')
  );
