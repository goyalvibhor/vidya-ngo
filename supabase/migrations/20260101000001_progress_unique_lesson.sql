-- Keep one progress row per learner and lesson.
-- Existing deployments may already have the old non-unique index name.

drop index if exists progress_user_id_lesson_id_idx;

create unique index progress_user_id_lesson_id_idx
  on progress(user_id, lesson_id);
