# Szkice treści SEO (do akceptacji przed publikacją)

Ten katalog zawiera robocze szkice (drafty) nowych podstron usługowych oraz artykułów blogowych zaplanowanych w `plans/seo-improvement-plan.md`.

**Ważne:** Pliki z katalogu `drafts/` **nie są** budowane przez Astro i **nie trafiają** do `dist/` ani `sitemap.xml`. Zostaną opublikowane dopiero po merytorycznym przejrzeniu i akceptacji przez Katarzynę Kozioł.

## Podstrony usługowe (`drafts/pages/`)

| Plik                                  | Docelowy URL                        | Główna fraza                             | Status              |
| :------------------------------------ | :---------------------------------- | :--------------------------------------- | :------------------ |
| `coaching-adhd-online.md`             | `/coaching-adhd-online`             | coaching ADHD dla dorosłych online       | Szkic do akceptacji |
| `konsultacje-rodzicielskie-online.md` | `/konsultacje-rodzicielskie-online` | konsultacje rodzicielskie online         | Szkic do akceptacji |
| `psychoterapia-online-za-granica.md`  | `/psychoterapia-online-za-granica`  | polski psychoterapeuta online za granicą | Szkic do akceptacji |

## Wpisy blogowe (`drafts/blog/`)

| Plik                                                                        | Docelowy URL                                                              | Główna fraza                             | Status              |
| :-------------------------------------------------------------------------- | :------------------------------------------------------------------------ | :--------------------------------------- | :------------------ |
| `coaching-adhd-dla-doroslych-na-czym-polega-i-czym-rozni-sie-od-terapii.md` | `/coaching-adhd-dla-doroslych-na-czym-polega-i-czym-rozni-sie-od-terapii` | coaching ADHD dla dorosłych              | Szkic do akceptacji |
| `terapia-cbt-act-dbt-i-terapia-schematow-jak-je-lacze.md`                   | `/terapia-cbt-act-dbt-i-terapia-schematow-jak-je-lacze`                   | terapia CBT ACT DBT terapia schematów    | Szkic do akceptacji |
| `przewlekly-lek-jak-rozpoznac-i-kiedy-umowic-konsultacje.md`                | `/przewlekly-lek-jak-rozpoznac-i-kiedy-umowic-konsultacje`                | przewlekły lęk kiedy do psychologa       | Szkic do akceptacji |
| `konsultacje-rodzicielskie-online-wsparcie-dla-rodzicow.md`                 | `/konsultacje-rodzicielskie-online-wsparcie-dla-rodzicow`                 | konsultacje rodzicielskie online         | Szkic do akceptacji |
| `polski-psychoterapeuta-za-granica-terapia-online-na-emigracji.md`          | `/polski-psychoterapeuta-za-granica-terapia-online-na-emigracji`          | polski psychoterapeuta za granicą online | Szkic do akceptacji |

## Lista kontrolna przed publikacją każdego szkicu

- [ ] Przejrzeć treść pod kątem zgodności z faktycznym sposobem pracy gabinetu (usunąć/uzupełnić wszystkie miejsca `TODO(właściciel)`).
- [ ] Dobrać zdjęcia (`cover` + `body` w `src/assets/` i wpis w `src/assets/media.ts`).
- [ ] Przenieść zaakceptowany wpis do `src/pages/<slug>.astro` i dodać metadane w `src/site.ts` (`BLOG_POSTS` lub `PAGE_LASTMOD`).
- [ ] Sprawdzić linkowanie wewnętrzne (strona główna, cennik, powiązane wpisy) oraz `bun run check && bun run build`.
