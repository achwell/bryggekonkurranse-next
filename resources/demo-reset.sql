-- Lokale Bryggetest-demodata, kjøres av Liquibase etter skjema- og stilimportene.
-- Innlogging: brygger01–10, dommer01–06 og arrangor01–04, alle med @bryggetest.example.
-- Felles testpassord: BryggeTest-2026!
-- Arrangør 01 eier konkurransen. Arrangør 02–04 er medarrangører.
-- Oppsettet nedenfor fyller inn dømming, finaler og publiserte resultater.

SET NAMES utf8mb4;
START TRANSACTION;

INSERT INTO organizations (id, name, organization_number)
VALUES ('00000000-0000-0000-0000-000000000001', 'Demo-organisasjon', '000000000');

SET @test_competition = 'e3000000-0000-4000-8000-000000000001';
SET @test_version = '4cfcad25-dac7-5be5-859d-0f33ff5d10e6';
SET @test_password_hash = '1292d609cd627c613086204f7ab6dbaa81dd9b60c3f1f17f65e2535656f55648475665798f8713b2449d60922c59ce62';

INSERT INTO app_users (id, display_name, first_name, last_name, email, brewery_name)
SELECT CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0')),
       CONCAT(person_title, ' ', person_number),
       person_title,
       person_number,
       CONCAT(email_prefix, person_number, '@bryggetest.example'),
       CASE WHEN seq <= 10 THEN CONCAT('Testbryggeri ', person_number) END
FROM (SELECT seq,
             CASE WHEN seq <= 10 THEN 'Brygger' WHEN seq <= 16 THEN 'Dommer' ELSE 'Arrangør' END       AS person_title,
             CASE WHEN seq <= 10 THEN 'brygger' WHEN seq <= 16 THEN 'dommer' ELSE 'arrangor' END       AS email_prefix,
             LPAD(CASE WHEN seq <= 10 THEN seq WHEN seq <= 16 THEN seq - 10 ELSE seq - 16 END, 2, '0') AS person_number
      FROM seq_1_to_20) AS people;

INSERT INTO local_accounts (password_hash, user_id)
SELECT @test_password_hash,
       CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0'))
FROM seq_1_to_20;

INSERT INTO user_roles (user_id, role)
SELECT CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0')),
       'BREWER'
FROM seq_1_to_20 WHERE seq <= 10;

INSERT INTO organization_memberships (id, organization_id, user_id, role)
SELECT UUID(), '00000000-0000-0000-0000-000000000001',
       CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0')),
       CASE WHEN seq <= 16 THEN 'JUDGE' WHEN seq = 17 THEN 'ADMIN' ELSE 'ORGANIZER' END
FROM seq_1_to_20 WHERE seq > 10 AND seq <= 20;

INSERT INTO organization_memberships (id, organization_id, user_id, role)
SELECT UUID(), '00000000-0000-0000-0000-000000000001',
       CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0')), NULL
FROM seq_1_to_20 WHERE seq <= 10;

INSERT INTO user_judge_qualifications (user_id, qualification)
SELECT CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0')), 'NORBRYGG'
FROM seq_11_to_16;

INSERT INTO competitions (id, organization_id, organizer_id, name, event_date, registration_deadline, share_category_reviews, description, status)
VALUES (@test_competition, '00000000-0000-0000-0000-000000000001', 'e1000000-0000-4000-8000-000000000017',
        CONCAT('Bryggetest ', YEAR(CURRENT_DATE) - 1), MAKEDATE(YEAR(CURRENT_DATE) - 1, 365),
        MAKEDATE(YEAR(CURRENT_DATE) - 1, 364), TRUE,
        'Arkivert testkonkurranse fra i fjor med 30 øl fra ti bryggere.', 'ARCHIVED');

SET @current_competition = 'e3000000-0000-4000-8000-000000000002';
INSERT INTO competitions (id, organization_id, organizer_id, name, event_date, registration_deadline, share_category_reviews, description, status)
VALUES (@current_competition, '00000000-0000-0000-0000-000000000001', 'e1000000-0000-4000-8000-000000000017',
        CONCAT('Bryggetest ', YEAR(CURRENT_DATE)), MAKEDATE(YEAR(CURRENT_DATE), 365),
        LEAST(CURRENT_DATE + INTERVAL 10 DAY, MAKEDATE(YEAR(CURRENT_DATE), 365)), TRUE,
        'Årets testkonkurranse med omtrent ti prosent av fjorårets bidrag.', 'REGISTRATION');

INSERT INTO competition_organizers (competition_id, user_id)
SELECT @test_competition, CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0'))
FROM seq_18_to_20;
INSERT INTO competition_organizers (competition_id, user_id)
SELECT @current_competition, CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0'))
FROM seq_18_to_20;

INSERT INTO competition_style_versions (competition_id, version_id)
VALUES (@test_competition, @test_version);
INSERT INTO competition_style_versions (competition_id, version_id)
VALUES (@current_competition, @test_version);

INSERT INTO competition_judging_stages (competition_id, stage, stage_position, advance_count)
VALUES (@test_competition, 'PRELIMINARY', 1, 3),
       (@test_competition, 'CATEGORY_FINAL', 2, 1),
       (@test_competition, 'OVERALL_FINAL', 3, NULL),
       (@current_competition, 'PRELIMINARY', 1, 3),
       (@current_competition, 'CATEGORY_FINAL', 2, 1),
       (@current_competition, 'OVERALL_FINAL', 3, NULL);

INSERT INTO beer_entries (id, competition_id, brewer_id, name, style_id, style_version_id, abv, ibu, ebc, brew_date)
SELECT CONCAT('e4000000-0000-4000-8000-', LPAD((seq - 1) * 3 + beer.number, 12, '0')),
       @test_competition,
       CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0')),
       CONCAT(beer.name, ' ', LPAD(seq, 2, '0')),
       beer.style_id,
       @test_version,
       beer.abv,
       beer.ibu,
       beer.ebc,
       CURRENT_DATE - INTERVAL (30 + seq) DAY
FROM seq_1_to_10
         CROSS JOIN (SELECT 1                                      AS number,
                            'Tsjekkisk pilsner'                    AS name,
                            '8bf879ab-54c3-5a94-a72b-fbb0ec749363' AS style_id,
                            4.8                                    AS abv,
                            35                                     AS ibu,
                            9                                      AS ebc
                     UNION ALL
                     SELECT 2, 'Amerikansk IPA', 'bc5c6e73-153a-59b3-b0b6-6762cba7760b', 6.5, 60, 15
                     UNION ALL
                     SELECT 3, 'Dry stout', 'dd4c581a-2bf8-5155-95c9-6def00b39f54', 4.3, 38, 85) AS beer;

-- Årets konkurranse har tre bidrag, omtrent ti prosent av fjorårets tretti.
INSERT INTO beer_entries (id, competition_id, brewer_id, name, style_id, style_version_id, abv, ibu, ebc, brew_date)
SELECT CONCAT('f4000000-0000-4000-8000-', LPAD(ROW_NUMBER() OVER (ORDER BY source.id), 12, '0')),
       @current_competition,
       source.brewer_id,
       CONCAT('Bryggetest ', YEAR(CURRENT_DATE), ' ', source.name),
       source.style_id,
       source.style_version_id,
       source.abv,
       source.ibu,
       source.ebc,
       source.brew_date
FROM (SELECT ranked.*
      FROM (SELECT e.*,
                   ROW_NUMBER() OVER (PARTITION BY c.category_number ORDER BY e.brewer_id, e.id) AS entry_in_category,
                   DENSE_RANK() OVER (ORDER BY c.category_number) AS category_position
            FROM beer_entries e
                     JOIN beer_styles b ON b.id = e.style_id
                     JOIN style_categories c ON c.id = b.category_id
            WHERE e.competition_id = @test_competition) AS ranked
      WHERE ranked.entry_in_category = ranked.category_position
      ORDER BY ranked.id) AS source;

-- Opprett dømmestedene som appen normalt oppretter ved påmelding.
INSERT INTO judging_sites (id, competition_id, version_id, category_number, name)
SELECT DISTINCT CONCAT('e5000000-0000-4000-8000-', LPAD(c.category_number, 12, '0')),
                @test_competition,
                @test_version,
                c.category_number,
                c.name
FROM beer_entries e
         JOIN beer_styles s ON s.id = e.style_id
         JOIN style_categories c ON c.id = s.category_id
WHERE e.competition_id = @test_competition;

INSERT INTO judging_sites (id, competition_id, version_id, category_number, name)
SELECT DISTINCT CONCAT('f5000000-0000-4000-8000-', LPAD(c.category_number, 12, '0')),
                @current_competition,
                @test_version,
                c.category_number,
                c.name
FROM beer_entries e
         JOIN beer_styles s ON s.id = e.style_id
         JOIN style_categories c ON c.id = s.category_id
WHERE e.competition_id = @current_competition;

-- Begrens konkurransen til hovedkategoriene testbidragene faktisk bruker.
INSERT INTO competition_style_categories (competition_id, version_id, category_number)
SELECT competition_id, version_id, category_number
FROM judging_sites
WHERE competition_id = @test_competition;
INSERT INTO competition_style_categories (competition_id, version_id, category_number)
SELECT @current_competition, version_id, category_number
FROM judging_sites
WHERE competition_id = @current_competition;

INSERT INTO judging_site_judges (site_id, judge_id)
SELECT s.id, CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0'))
FROM judging_sites s
         CROSS JOIN seq_11_to_16
WHERE s.competition_id = @test_competition;

INSERT INTO judging_site_judges (site_id, judge_id)
SELECT current_site.id, source_judges.judge_id
FROM judging_sites current_site
         JOIN judging_sites source_site ON source_site.version_id = current_site.version_id
    AND source_site.category_number = current_site.category_number
    AND source_site.competition_id = @test_competition
         JOIN judging_site_judges source_judges ON source_judges.site_id = source_site.id
WHERE current_site.competition_id = @current_competition;

-- Hvert dømmested får to paneler, slik at alle flights og finaler bruker et panel fra samme sted.
INSERT INTO judging_panels (id, competition_id, site_id, name)
SELECT CONCAT('e6000000-0000-4000-8000-', LPAD(s.category_number * 10 + panel_number.seq, 12, '0')),
       s.competition_id,
       s.id,
       CONCAT(IF(panel_number.seq = 1, 'Panel Nord – ', 'Panel Sør – '), s.name)
FROM judging_sites s
         CROSS JOIN seq_1_to_2 panel_number
WHERE s.competition_id = @test_competition;

INSERT INTO judging_panels (id, competition_id, site_id, name)
SELECT CONCAT('f6000000-0000-4000-8000-', LPAD(s.category_number * 10 + panel_number.seq, 12, '0')),
       s.competition_id,
       s.id,
       source_panel.name
FROM judging_sites s
         CROSS JOIN seq_1_to_2 panel_number
         JOIN judging_sites source_site ON source_site.competition_id = @test_competition
    AND source_site.version_id = s.version_id AND source_site.category_number = s.category_number
         JOIN judging_panels source_panel ON source_panel.site_id = source_site.id
    AND source_panel.name LIKE IF(panel_number.seq = 1, 'Panel Nord%', 'Panel Sør%')
WHERE s.competition_id = @current_competition;

INSERT INTO judging_panel_members (panel_id, judge_id, member_position)
SELECT CONCAT('e6000000-0000-4000-8000-', LPAD(s.category_number * 10 + panel_number.seq, 12, '0')),
       CONCAT('e1000000-0000-4000-8000-', LPAD(judge.seq, 12, '0')),
       1 + MOD(judge.seq - 11, 3)
FROM judging_sites s
         CROSS JOIN seq_1_to_2 panel_number
         CROSS JOIN seq_11_to_16 judge
WHERE s.competition_id = @test_competition
  AND panel_number.seq = 1 + (judge.seq - 11) DIV 3;

INSERT INTO judging_panel_members (panel_id, judge_id, member_position)
SELECT target_panel.id, source_member.judge_id, source_member.member_position
FROM judging_panels target_panel
         JOIN judging_sites target_site ON target_site.id = target_panel.site_id
         JOIN judging_sites source_site ON source_site.competition_id = @test_competition
    AND source_site.version_id = target_site.version_id AND source_site.category_number = target_site.category_number
         JOIN judging_panels source_panel ON source_panel.site_id = source_site.id
    AND source_panel.name = target_panel.name
         JOIN judging_panel_members source_member ON source_member.panel_id = source_panel.id
WHERE target_panel.competition_id = @current_competition;

INSERT INTO judging_rounds (id, competition_id, site_id, stage, name, panel_id, panel_managed)
SELECT CONCAT('e7000000-0000-4000-8000-', LPAD(s.category_number * 10 + seq, 12, '0')),
       s.competition_id,
       s.id,
       'PRELIMINARY',
       CONCAT(s.name, ' – flight ', seq),
       p.id,
       TRUE
FROM judging_sites s
         CROSS JOIN seq_1_to_2
         JOIN judging_panels p ON p.id = CONCAT('e6000000-0000-4000-8000-', LPAD(s.category_number * 10 + seq, 12, '0'))
WHERE s.competition_id = @test_competition;

INSERT INTO judging_round_panel_members (round_id, judge_id, member_position)
SELECT r.id, m.judge_id, m.member_position
FROM judging_rounds r
         JOIN judging_sites s ON s.id = r.site_id
         JOIN judging_panel_members m ON m.panel_id = r.panel_id
WHERE s.competition_id = @test_competition
  AND r.stage = 'PRELIMINARY';

INSERT INTO judging_round_entries (competition_id, round_id, entry_id)
SELECT @test_competition,
       CONCAT('e7000000-0000-4000-8000-',
              LPAD(category_number * 10 + CEILING(entry_number / 5), 12, '0')),
       entry_id
FROM (SELECT e.id                                                             AS entry_id,
             c.category_number,
             ROW_NUMBER() OVER (PARTITION BY c.category_number ORDER BY e.id) AS entry_number
      FROM beer_entries e
               JOIN beer_styles s ON s.id = e.style_id
               JOIN style_categories c ON c.id = s.category_id
      WHERE e.competition_id = @test_competition) AS numbered_entries;

INSERT INTO competition_judge_numbers (competition_id, judge_id, judge_number)
SELECT @test_competition, CONCAT('e1000000-0000-4000-8000-', LPAD(seq, 12, '0')), seq - 10
FROM seq_11_to_16;
INSERT INTO judging_assignments (id, round_id, entry_id, judge_id)
SELECT UUID(), r.id, re.entry_id, sj.judge_id
FROM judging_rounds r
         JOIN judging_round_entries re ON re.round_id = r.id
         JOIN judging_sites s ON s.id = r.site_id
         JOIN judging_round_panel_members sj ON sj.round_id = r.id
WHERE s.competition_id = @test_competition;

UPDATE competitions
SET judging_started = TRUE
WHERE id = @test_competition;

COMMIT;
-- Fyller dommerskjemaer for kvalifiseringen,
-- diskvalifiserer tre prøver og lukker ferdig bedømte flights.
-- Resultatene kan deretter forhåndsvises og publiseres av arrangøren i appen.

SET NAMES utf8mb4;
START TRANSACTION;

SET @test_competition = 'e3000000-0000-4000-8000-000000000001';

UPDATE beer_entries e
    JOIN judging_round_entries re ON re.entry_id = e.id
    JOIN judging_rounds r ON r.id = re.round_id
SET e.disqualification_comment = CASE RIGHT(e.id, 2)
                                     WHEN '01' THEN 'Prøven var lekk ved mottak.'
                                     WHEN '17' THEN 'Prøven hadde feil etikett.'
                                     WHEN '30' THEN 'Det manglet tilstrekkelig prøvevolum.'
    END
WHERE e.competition_id = @test_competition
  AND r.stage = 'PRELIMINARY'
  AND NOT r.closed
  AND e.disqualification_comment IS NULL
  AND e.id IN (
               'e4000000-0000-4000-8000-000000000001',
               'e4000000-0000-4000-8000-000000000017',
               'e4000000-0000-4000-8000-000000000030'
    );

UPDATE judging_assignments a
    JOIN beer_entries e ON e.id = a.entry_id
    JOIN judging_rounds r ON r.id = a.round_id
    JOIN judging_sites s ON s.id = r.site_id
-- Deterministisk variasjon mellom både bidrag og dommere.
    JOIN (SELECT entry.seq                               AS entry_number,
                 judge.seq                               AS judge_number,
                 9 + MOD(entry.seq + judge.seq, 7)       AS aroma_score,
                 3 + MOD(entry.seq + judge.seq, 3)       AS appearance_score,
                 16 + MOD(entry.seq * 3 + judge.seq, 10) AS flavor_score,
                 3 + MOD(entry.seq * 2 + judge.seq, 3)   AS mouthfeel_score
          FROM seq_1_to_30 entry
                   CROSS JOIN seq_11_to_16 judge) scores ON e.id = CONCAT('e4000000-0000-4000-8000-', LPAD(scores.entry_number, 12, '0'))
        AND a.judge_id = CONCAT('e1000000-0000-4000-8000-', LPAD(scores.judge_number, 12, '0'))
SET a.score       = scores.aroma_score + scores.appearance_score + scores.flavor_score + scores.mouthfeel_score,
    a.review_date = CURRENT_DATE,
    a.feedback    = 'Testbedømming. Prøven har tydelig stilpreg og jevn balanse.',
    a.sheet       = JSON_OBJECT(
            'date', DATE_FORMAT(CURRENT_DATE, '%Y-%m-%d'),
            'assessment', JSON_OBJECT(
                    'qualification', 'NORBRYGG',
                    'container', 'GLASS_BOTTLE',
                    'fill', 'NORMAL',
                    'aroma', JSON_OBJECT(
                            'score', scores.aroma_score, 'description', 'Ren aroma med tydelig stilpreg.',
                            'deduction', IF(scores.aroma_score < 15, 'Aromaen kunne vært mer uttrykksfull.', NULL)
                             ),
                    'appearance', JSON_OBJECT('score', scores.appearance_score, 'description', 'Jevnt og stabilt skum.'),
                    'color', CASE s.category_number WHEN 8 THEN 'BROWN_BLACK' WHEN 6 THEN 'AMBER' ELSE 'GOLD' END,
                    'clarity', IF(s.category_number = 8, 'OPAQUE', 'CLEAR'),
                    'flavor', JSON_OBJECT(
                            'score', scores.flavor_score, 'description', 'Balansert smak med en ren avslutning.',
                            'deduction', IF(scores.flavor_score < 25, 'Noe kort ettersmak.', NULL)
                              ),
                    'mouthfeel', JSON_OBJECT('score', scores.mouthfeel_score, 'description', 'Behagelig fylde og kullsyre.'),
                    'body', 'MEDIUM',
                    'carbonation', 'MEDIUM'
                          )
                    )
WHERE e.competition_id = @test_competition
  AND r.stage = 'PRELIMINARY'
  AND NOT r.closed
  AND e.disqualification_comment IS NULL
  AND a.score IS NULL;

UPDATE judging_rounds r
    JOIN judging_sites s ON s.id = r.site_id
SET r.closed = TRUE
WHERE s.competition_id = @test_competition
  AND r.stage = 'PRELIMINARY'
  AND NOT r.closed
  AND r.id LIKE 'e7000000-0000-4000-8000-%'
  AND NOT EXISTS (SELECT 1
                  FROM judging_round_entries re
                           JOIN beer_entries e ON e.id = re.entry_id
                  WHERE re.round_id = r.id
                    AND e.disqualification_comment IS NULL
                    AND 3 <> (SELECT COUNT(*)
                              FROM judging_assignments a
                                       JOIN judging_round_panel_members m ON m.round_id = a.round_id AND m.judge_id = a.judge_id
                              WHERE a.round_id = r.id
                                AND a.entry_id = e.id
                                AND a.score IS NOT NULL));

COMMIT;
-- Oppretter, bedømmer og lukker kategorifinalene.
-- Ved likt poengsnitt går bidraget med lavest ID videre i testdataene.

SET NAMES utf8mb4;
START TRANSACTION;

SET @test_competition = 'e3000000-0000-4000-8000-000000000001';

-- Krev at alle flightene i forrige fase er lukket.
SET @test_final_ready = (SELECT COUNT(*) = 6 AND COUNT(*) = SUM(r.closed)
                         FROM judging_rounds r
                                  JOIN judging_sites s ON s.id = r.site_id
                         WHERE s.competition_id = @test_competition
                           AND r.stage = 'PRELIMINARY');

INSERT INTO judging_rounds (id, competition_id, site_id, stage, name, panel_id, panel_managed)
SELECT CONCAT('e8000000-0000-4000-8000-', LPAD(s.category_number, 12, '0')),
       s.competition_id,
       s.id,
       'CATEGORY_FINAL',
       CONCAT('Kategorifinale – ', s.name),
       p.id,
       TRUE
FROM judging_sites s
         JOIN judging_panels p ON p.id = CONCAT('e6000000-0000-4000-8000-', LPAD(s.category_number * 10 + 1, 12, '0'))
WHERE s.competition_id = @test_competition
  AND @test_final_ready;

INSERT INTO judging_round_panel_members (round_id, judge_id, member_position)
SELECT r.id, m.judge_id, m.member_position
FROM judging_rounds r
         JOIN judging_sites s ON s.id = r.site_id
         JOIN judging_panel_members m ON m.panel_id = r.panel_id
WHERE s.competition_id = @test_competition
  AND @test_final_ready
  AND r.stage = 'CATEGORY_FINAL';

-- Bruk de beste poengsnittene i hver kategori på tvers av de innledende flightene.
INSERT INTO judging_round_entries (competition_id, round_id, entry_id)
SELECT @test_competition, finals.id, ranked.entry_id
FROM (SELECT r.site_id,
             a.entry_id,
             ROW_NUMBER() OVER (
                 PARTITION BY r.site_id ORDER BY AVG(a.score) DESC, a.entry_id
                 ) AS position_in_category
      FROM judging_assignments a
               JOIN judging_rounds r ON r.id = a.round_id
               JOIN beer_entries e ON e.id = a.entry_id
      WHERE e.competition_id = @test_competition
        AND r.stage = 'PRELIMINARY'
        AND r.closed
        AND a.score IS NOT NULL
        AND e.disqualification_comment IS NULL
      GROUP BY r.site_id, a.entry_id) AS ranked
         JOIN judging_rounds finals ON finals.site_id = ranked.site_id
         JOIN competition_judging_stages configuration ON configuration.competition_id = @test_competition
    AND configuration.stage = 'PRELIMINARY'
WHERE @test_final_ready
  AND finals.stage = 'CATEGORY_FINAL'
  AND finals.id LIKE 'e8000000-0000-4000-8000-%'
  AND ranked.position_in_category <= configuration.advance_count;

-- Bruk prøvens skjema fra forrige fase som mal og gi nye, varierte smakspoeng.
INSERT INTO judging_assignments (id, round_id, entry_id, judge_id, score, feedback, sheet, review_date)
SELECT UUID(),
       final_round.id,
       re.entry_id,
       sj.judge_id,
       prior.score - JSON_VALUE(prior.sheet, '$.assessment.flavor.score')
           + 17 + MOD(RIGHT(re.entry_id, 2) + RIGHT(sj.judge_id, 2), 8),
       'Testbedømming i kategorifinalen. God balanse og tydelig stilpreg.',
       JSON_SET(prior.sheet,
                '$.date', DATE_FORMAT(CURRENT_DATE, '%Y-%m-%d'),
                '$.assessment.flavor.score', 17 + MOD(RIGHT(re.entry_id, 2) + RIGHT(sj.judge_id, 2), 8),
                '$.assessment.flavor.description', 'God balanse og tydelig stilpreg ved ny bedømming.',
                '$.assessment.flavor.deduction', 'Smaksbildet kunne vært mer nyansert.'
       ),
       CURRENT_DATE
FROM judging_rounds final_round
         JOIN judging_round_entries re ON re.round_id = final_round.id
         JOIN judging_round_panel_members sj ON sj.round_id = final_round.id
         JOIN (SELECT a.entry_id,
                      a.score,
                      a.sheet,
                      ROW_NUMBER() OVER (
                          PARTITION BY a.entry_id ORDER BY a.judge_id
                          ) AS template_number
               FROM judging_assignments a
                        JOIN judging_rounds r ON r.id = a.round_id
                        JOIN beer_entries e ON e.id = a.entry_id
               WHERE e.competition_id = @test_competition
                 AND r.stage = 'PRELIMINARY'
                 AND r.closed
                 AND a.score IS NOT NULL
                 AND a.sheet IS NOT NULL) AS prior ON prior.entry_id = re.entry_id AND prior.template_number = 1
WHERE @test_final_ready
  AND final_round.stage = 'CATEGORY_FINAL'
  AND final_round.id LIKE 'e8000000-0000-4000-8000-%';

UPDATE judging_rounds r
SET r.closed = TRUE
WHERE @test_final_ready
  AND r.stage = 'CATEGORY_FINAL'
  AND r.id LIKE 'e8000000-0000-4000-8000-%'
  AND EXISTS (SELECT 1 FROM judging_round_entries re WHERE re.round_id = r.id)
  AND NOT EXISTS (SELECT 1
                  FROM judging_round_entries re
                  WHERE re.round_id = r.id
                    AND 3 <> (SELECT COUNT(*)
                              FROM judging_assignments a
                                       JOIN judging_round_panel_members m ON m.round_id = a.round_id AND m.judge_id = a.judge_id
                              WHERE a.round_id = r.id
                                AND a.entry_id = re.entry_id
                                AND a.score IS NOT NULL
                                AND a.sheet IS NOT NULL));

COMMIT;
-- Oppretter, bedømmer og lukker Samlet finale.
-- Ved likt poengsnitt går bidraget med lavest ID videre i testdataene.

SET NAMES utf8mb4;
START TRANSACTION;

SET @test_competition = 'e3000000-0000-4000-8000-000000000001';

-- Krev at alle flightene i forrige fase er lukket.
SET @test_final_ready = (SELECT COUNT(*) = 3 AND COUNT(*) = SUM(r.closed)
                         FROM judging_rounds r
                                  JOIN judging_sites s ON s.id = r.site_id
                         WHERE s.competition_id = @test_competition
                           AND r.stage = 'CATEGORY_FINAL');

INSERT INTO judging_rounds (id, competition_id, site_id, stage, name, panel_id, panel_managed)
SELECT 'e9000000-0000-4000-8000-000000000001',
       s.competition_id,
       s.id,
       'OVERALL_FINAL',
       'Samlet finale',
       p.id,
       TRUE
FROM judging_sites s
         JOIN judging_panels p ON p.id = CONCAT('e6000000-0000-4000-8000-', LPAD(s.category_number * 10 + 1, 12, '0'))
WHERE s.competition_id = @test_competition
  AND @test_final_ready
  AND s.category_number = (SELECT MIN(category_number)
                           FROM judging_sites
                           WHERE competition_id = @test_competition);

INSERT INTO judging_round_panel_members (round_id, judge_id, member_position)
SELECT r.id, m.judge_id, m.member_position
FROM judging_rounds r
         JOIN judging_sites s ON s.id = r.site_id
         JOIN judging_panel_members m ON m.panel_id = r.panel_id
WHERE s.competition_id = @test_competition
  AND @test_final_ready
  AND r.stage = 'OVERALL_FINAL';

-- Bruk vinneren fra hver kategorifinale.
INSERT INTO judging_round_entries (competition_id, round_id, entry_id)
SELECT @test_competition, finals.id, ranked.entry_id
FROM (SELECT r.site_id,
             a.entry_id,
             ROW_NUMBER() OVER (
                 PARTITION BY r.site_id ORDER BY AVG(a.score) DESC, a.entry_id
                 ) AS position_in_category
      FROM judging_assignments a
               JOIN judging_rounds r ON r.id = a.round_id
               JOIN beer_entries e ON e.id = a.entry_id
      WHERE e.competition_id = @test_competition
        AND r.stage = 'CATEGORY_FINAL'
        AND r.closed
        AND a.score IS NOT NULL
        AND e.disqualification_comment IS NULL
      GROUP BY r.site_id, a.entry_id) AS ranked
         JOIN judging_rounds finals ON finals.stage = 'OVERALL_FINAL'
         JOIN competition_judging_stages configuration ON configuration.competition_id = @test_competition
    AND configuration.stage = 'CATEGORY_FINAL'
WHERE @test_final_ready
  AND finals.stage = 'OVERALL_FINAL'
  AND finals.id LIKE 'e9000000-0000-4000-8000-%'
  AND ranked.position_in_category <= configuration.advance_count;

-- Bruk prøvens skjema fra forrige fase som mal og gi nye, varierte smakspoeng.
INSERT INTO judging_assignments (id, round_id, entry_id, judge_id, score, feedback, sheet, review_date)
SELECT UUID(),
       final_round.id,
       re.entry_id,
       sj.judge_id,
       prior.score - JSON_VALUE(prior.sheet, '$.assessment.flavor.score')
           + 19 + MOD(RIGHT(re.entry_id, 2) + RIGHT(sj.judge_id, 2), 6),
       'Testbedømming i samlet finale. God balanse og tydelig stilpreg.',
       JSON_SET(prior.sheet,
                '$.date', DATE_FORMAT(CURRENT_DATE, '%Y-%m-%d'),
                '$.assessment.flavor.score', 19 + MOD(RIGHT(re.entry_id, 2) + RIGHT(sj.judge_id, 2), 6),
                '$.assessment.flavor.description', 'God balanse og tydelig stilpreg ved ny bedømming.',
                '$.assessment.flavor.deduction', 'Smaksbildet kunne vært mer nyansert.'
       ),
       CURRENT_DATE
FROM judging_rounds final_round
         JOIN judging_round_entries re ON re.round_id = final_round.id
         JOIN judging_round_panel_members sj ON sj.round_id = final_round.id
         JOIN (SELECT a.entry_id,
                      a.score,
                      a.sheet,
                      ROW_NUMBER() OVER (
                          PARTITION BY a.entry_id ORDER BY a.judge_id
                          ) AS template_number
               FROM judging_assignments a
                        JOIN judging_rounds r ON r.id = a.round_id
                        JOIN beer_entries e ON e.id = a.entry_id
               WHERE e.competition_id = @test_competition
                 AND r.stage = 'CATEGORY_FINAL'
                 AND r.closed
                 AND a.score IS NOT NULL
                 AND a.sheet IS NOT NULL) AS prior ON prior.entry_id = re.entry_id AND prior.template_number = 1
WHERE @test_final_ready
  AND final_round.stage = 'OVERALL_FINAL'
  AND final_round.id LIKE 'e9000000-0000-4000-8000-%';

UPDATE judging_rounds r
SET r.closed = TRUE
WHERE @test_final_ready
  AND r.stage = 'OVERALL_FINAL'
  AND r.id LIKE 'e9000000-0000-4000-8000-%'
  AND EXISTS (SELECT 1 FROM judging_round_entries re WHERE re.round_id = r.id)
  AND NOT EXISTS (SELECT 1
                  FROM judging_round_entries re
                  WHERE re.round_id = r.id
                    AND 3 <> (SELECT COUNT(*)
                              FROM judging_assignments a
                                       JOIN judging_round_panel_members m ON m.round_id = a.round_id AND m.judge_id = a.judge_id
                              WHERE a.round_id = r.id
                                AND a.entry_id = re.entry_id
                                AND a.score IS NOT NULL
                                AND a.sheet IS NOT NULL));

COMMIT;
-- Publiserer Bryggetest når Samlet finale og alle tidligere flights er lukket.
-- En eventuell eksisterende publisering for konkurransen beholdes.

SET NAMES utf8mb4;
START TRANSACTION;

SET @test_competition = 'e3000000-0000-4000-8000-000000000001';
SET @test_publication = UUID();

-- I Bryggetest har dommerne ingen egne bidrag i konkurransen.
CREATE TEMPORARY TABLE bryggetest_completed_reviews AS
SELECT a.id                                                                             AS assignment_id,
       a.entry_id,
       a.score,
       a.feedback,
       a.sheet,
       a.review_date,
       r.id                                                                             AS round_id,
       r.name                                                                           AS round_name,
       r.stage,
       u.display_name                                                                   AS judge_name,
       numbers.judge_number,
       CASE r.stage WHEN 'OVERALL_FINAL' THEN 3 WHEN 'CATEGORY_FINAL' THEN 2 ELSE 1 END AS stage_priority
FROM judging_assignments a
         JOIN judging_rounds r ON r.id = a.round_id
         JOIN app_users u ON u.id = a.judge_id
         JOIN beer_entries e ON e.id = a.entry_id
         JOIN competition_judge_numbers numbers ON numbers.competition_id = e.competition_id AND numbers.judge_id = a.judge_id
WHERE e.competition_id = @test_competition
  AND e.disqualification_comment IS NULL
  AND r.closed
  AND a.score IS NOT NULL;

INSERT INTO competition_result_publications (id, competition_id, published_at, unscored_entries)
SELECT @test_publication,
       c.id,
       UTC_TIMESTAMP(6),
       (SELECT COUNT(*)
        FROM beer_entries e
        WHERE e.competition_id = c.id
          AND e.disqualification_comment IS NULL
          AND NOT EXISTS (SELECT 1 FROM bryggetest_completed_reviews a WHERE a.entry_id = e.id))
FROM competitions c
WHERE c.id = @test_competition
  AND EXISTS (SELECT 1 FROM bryggetest_completed_reviews a WHERE a.stage = 'OVERALL_FINAL')
  AND NOT EXISTS (SELECT 1
                  FROM judging_rounds r
                           JOIN judging_sites s ON s.id = r.site_id
                  WHERE s.competition_id = c.id
                    AND NOT r.closed)
  AND NOT EXISTS (SELECT 1 FROM competition_result_publications p WHERE p.competition_id = c.id);

SET @test_published = ROW_COUNT();

-- Ranger først etter høyeste bedømte fase, så etter snittet i den fasen.
-- RANK gir delt plassering ved lik poengsum. Avrunding skjer etter rangeringen.
INSERT INTO competition_result_rows (id, publication_id, entry_id, brewer_id, placing, entry_name, brewery_name,
                                     average_score, review_count, style_id, style_version_id, guideline_name,
                                     version_label, category_number, category_name, style_code, style_name, judging_stage)
SELECT UUID(),
       @test_publication,
       e.id,
       e.brewer_id,
       RANK() OVER (ORDER BY ranking.stage_priority DESC, ranking.average_score DESC),
       e.name,
       COALESCE(NULLIF(TRIM(u.brewery_name), ''), u.display_name),
       ROUND(ranking.average_score, 2),
       ranking.review_count,
       bs.id,
       v.id,
       g.name,
       v.label,
       c.category_number,
       c.name,
       bs.style_code,
       bs.name,
       ranking.stage
FROM (SELECT review.entry_id,
             review.stage,
             review.stage_priority,
             AVG(review.score) AS average_score,
             COUNT(*)          AS review_count
      FROM (SELECT a.*, MAX(a.stage_priority) OVER (PARTITION BY a.entry_id) AS highest_stage
            FROM bryggetest_completed_reviews a) AS review
      WHERE review.stage_priority = review.highest_stage
      GROUP BY review.entry_id, review.stage, review.stage_priority) AS ranking
         JOIN beer_entries e ON e.id = ranking.entry_id
         JOIN app_users u ON u.id = e.brewer_id
         JOIN beer_styles bs ON bs.id = e.style_id
         JOIN style_categories c ON c.id = bs.category_id
         JOIN style_guideline_versions v ON v.id = bs.version_id
         JOIN style_guidelines g ON g.id = v.guideline_id
WHERE @test_published = 1;

-- Kopier bedømmingene fra alle faser, slik at bryggeren kan laste ned alle sine skjemaer.
INSERT INTO competition_result_reviews (result_id, review_order, score, feedback, round_name, sheet, review_date, round_id, round_stage, judge_name, judge_number)
SELECT result.id,
       ROW_NUMBER() OVER (PARTITION BY result.id ORDER BY a.assignment_id) - 1,
       a.score,
       a.feedback,
       a.round_name,
       a.sheet,
       a.review_date,
       a.round_id,
       a.stage,
       a.judge_name,
       a.judge_number
FROM competition_result_rows result
         JOIN bryggetest_completed_reviews a ON a.entry_id = result.entry_id
WHERE result.publication_id = @test_publication
  AND @test_published = 1;

DROP TEMPORARY TABLE bryggetest_completed_reviews;
COMMIT;
