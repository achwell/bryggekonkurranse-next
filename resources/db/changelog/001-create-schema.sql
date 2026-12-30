CREATE TABLE `app_users` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `display_name` varchar(255) NOT NULL,
  `first_name` varchar(100) DEFAULT NULL,
  `middle_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `zip` varchar(20) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `phone` varchar(32) DEFAULT NULL,
  `email` varchar(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `brewery_name` varchar(160) DEFAULT NULL,
  `profile_picture_source` varchar(10) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'NONE',
  `judge_active` boolean NOT NULL DEFAULT TRUE,
  `locked` boolean NOT NULL DEFAULT FALSE,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_app_users_email` (`email`),
  CONSTRAINT `ck_app_users_profile_picture_source` CHECK (`profile_picture_source` in ('CUSTOM','NONE'))
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE organizations (
  id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  name varchar(160) NOT NULL,
  organization_number char(9) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  logo_data_url longtext NULL,
  locked boolean NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_organizations_name (name),
  UNIQUE KEY uq_organizations_number (organization_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE organization_memberships (
  id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  organization_id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  user_id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  role varchar(16) CHARACTER SET ascii COLLATE ascii_bin NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_org_membership (organization_id,user_id,role),
  CONSTRAINT fk_org_membership_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_org_membership_user FOREIGN KEY (user_id) REFERENCES app_users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `local_accounts` (
  `password_hash` varchar(255) NOT NULL,
  `user_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `reset_token_hash` varchar(64) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `reset_requested_at` timestamp(6) NULL DEFAULT NULL,
  `reset_email` varchar(254) DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_local_accounts_reset_token` (`reset_token_hash`),
  CONSTRAINT `fk_local_accounts_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `user_roles` (
  `user_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `role` varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (`user_id`,`role`),
  CONSTRAINT `fk_user_roles_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_user_roles_role` CHECK (`role` in ('BREWER','MASTER'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `user_judge_qualifications` (
  `user_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `qualification` varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (`user_id`,`qualification`),
  CONSTRAINT `fk_judge_qualification_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_judge_qualification` CHECK (`qualification` IN ('NORBRYGG','BJCP','SHBF','OTHER','NOT_CERTIFIED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `profile_pictures` (
  `user_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `revision` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `content` mediumblob NOT NULL,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_profile_pictures_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `registration_state` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `first_user_created` tinyint(1) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `ck_registration_state_singleton` CHECK (`id` = '00000000-0000-0000-0000-000000000001')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `style_guidelines` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `name` varchar(160) NOT NULL,
  `beverage_type` varchar(8) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'BEER',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_style_guidelines_name` (`name`),
  CONSTRAINT `ck_guideline_beverage_type` CHECK (`beverage_type` in ('BEER','MEAD','CIDER'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `style_guideline_versions` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `guideline_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `label` varchar(80) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_style_guideline_version` (`guideline_id`,`label`),
  UNIQUE KEY `uq_style_guideline_version_id` (`guideline_id`,`id`),
  CONSTRAINT `fk_style_guideline_version` FOREIGN KEY (`guideline_id`) REFERENCES `style_guidelines` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE style_version_sources
(
    version_id         CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
    source_json        LONGTEXT                                       NOT NULL CHECK (JSON_VALID(source_json)),
    original_file      BOOLEAN                                        NOT NULL DEFAULT TRUE,
    import_source_json LONGTEXT CHECK (import_source_json IS NULL OR JSON_VALID(import_source_json)),
    CONSTRAINT fk_style_version_source FOREIGN KEY (version_id)
        REFERENCES style_guideline_versions (id) ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `style_guideline_settings` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `default_guideline_id` char(36) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `ck_style_guideline_settings_singleton` CHECK (`id` = '00000000-0000-0000-0000-000000000001'),
  CONSTRAINT `fk_default_style_guideline` FOREIGN KEY (`default_guideline_id`) REFERENCES `style_guidelines` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `style_guideline_default_versions` (
  `guideline_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `version_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (`guideline_id`),
  CONSTRAINT `fk_style_guideline_default_version` FOREIGN KEY (`guideline_id`,`version_id`)
    REFERENCES `style_guideline_versions` (`guideline_id`,`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `style_categories` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `version_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `category_number` int(11) NOT NULL,
  `name` varchar(160) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_style_category_version` (`id`, `version_id`),
  UNIQUE KEY `uq_style_category_number` (`version_id`,`category_number`),
  CONSTRAINT `fk_style_category_version` FOREIGN KEY (`version_id`) REFERENCES `style_guideline_versions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `beer_styles` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `category_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `version_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `style_code` varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `name` varchar(160) NOT NULL,
  `updated` date DEFAULT NULL,
  `updated_notes` text DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `og_min`     double DEFAULT NULL,
  `og_max`     double DEFAULT NULL,
  `fg_min`     double DEFAULT NULL,
  `fg_max`     double DEFAULT NULL,
  `abv_min`    double DEFAULT NULL,
  `abv_max`    double DEFAULT NULL,
  `ibu_min`    double DEFAULT NULL,
  `ibu_max`    double DEFAULT NULL,
  `ebc_min`    double DEFAULT NULL,
  `ebc_max`    double DEFAULT NULL,
  `aroma` text DEFAULT NULL,
  `look` text DEFAULT NULL,
  `flavor` text DEFAULT NULL,
  `mouthfeel` text DEFAULT NULL,
  `examples` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_beer_style_version` (`id`, `version_id`),
  UNIQUE KEY `uq_beer_style_code` (`category_id`,`style_code`),
  CONSTRAINT `fk_beer_style_category` FOREIGN KEY (`category_id`, `version_id`) REFERENCES `style_categories` (`id`, `version_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `competitions` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `organization_id` char(36) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `open_to_all_brewers` boolean NOT NULL DEFAULT false,
  `organizer_id` char(36) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `name` varchar(160) NOT NULL,
  `event_date` date DEFAULT NULL,
  `registration_deadline`  date             DEFAULT NULL,
  `description` text DEFAULT NULL,
  `judging_started` tinyint(1) NOT NULL DEFAULT 0,
  `share_category_reviews` boolean NOT NULL DEFAULT FALSE,
  `show_judge_names`       boolean NOT NULL DEFAULT FALSE,
  `status` varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'PLANNING',
  PRIMARY KEY (`id`),
  KEY `fk_competition_organizer` (`organizer_id`),
  CONSTRAINT `fk_competition_organizer` FOREIGN KEY (`organizer_id`) REFERENCES `app_users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_competition_organization` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`),
  CONSTRAINT `ck_competition_status` CHECK (`status` IN ('PLANNING', 'REGISTRATION', 'JUDGING', 'COMPLETED', 'ARCHIVED'))
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_uca1400_ai_ci;$$

CREATE TABLE competition_judging_stages
(
    competition_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin    NOT NULL,
    stage          VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    stage_position INT,
    advance_count  INT,
    PRIMARY KEY (competition_id, stage),
    CONSTRAINT uq_competition_stage_position UNIQUE (competition_id, stage_position),
    CONSTRAINT fk_competition_judging_stage FOREIGN KEY (competition_id) REFERENCES competitions (id) ON DELETE CASCADE,
    CONSTRAINT ck_competition_stage CHECK (stage IN ('PRELIMINARY', 'CATEGORY_FINAL', 'OVERALL_FINAL')),
    CONSTRAINT ck_competition_stage_position CHECK (stage_position BETWEEN 1 AND 3),
    CONSTRAINT ck_competition_stage_advance_count CHECK (
        (stage = 'OVERALL_FINAL' AND advance_count IS NULL)
            OR (stage IN ('PRELIMINARY', 'CATEGORY_FINAL') AND advance_count IS NOT NULL AND advance_count > 0)
        )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `competition_organizers` (
  `competition_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `user_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (`competition_id`, `user_id`),
  KEY `fk_competition_organizers_user` (`user_id`),
  CONSTRAINT `fk_competition_organizers_competition` FOREIGN KEY (`competition_id`) REFERENCES `competitions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_competition_organizers_user` FOREIGN KEY (`user_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `competition_style_versions` (
  `competition_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `version_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (`competition_id`,`version_id`),
  KEY `fk_competition_style_version` (`version_id`),
  CONSTRAINT `fk_competition_style_competition` FOREIGN KEY (`competition_id`) REFERENCES `competitions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_competition_style_version` FOREIGN KEY (`version_id`) REFERENCES `style_guideline_versions` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE competition_style_categories
(
    competition_id  CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    version_id      CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    category_number INT                                            NOT NULL,
    PRIMARY KEY (competition_id, version_id, category_number),
    CONSTRAINT fk_competition_category_version FOREIGN KEY (competition_id, version_id)
        REFERENCES competition_style_versions (competition_id, version_id) ON DELETE CASCADE,
    CONSTRAINT fk_competition_category_catalog FOREIGN KEY (version_id, category_number)
        REFERENCES style_categories (version_id, category_number)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_uca1400_ai_ci;$$

CREATE TABLE competition_judge_numbers
(
    competition_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    judge_id       CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    judge_number   INT                                            NOT NULL,
    PRIMARY KEY (competition_id, judge_id),
    UNIQUE KEY uq_competition_judge_number (competition_id, judge_number),
    CONSTRAINT fk_competition_judge_number_competition FOREIGN KEY (competition_id)
        REFERENCES competitions (id) ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `beer_entries` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `competition_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `brewer_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `name` varchar(160) NOT NULL,
  `description` text DEFAULT NULL,
  `disqualification_comment` text DEFAULT NULL,
  `style_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `style_version_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `abv` double DEFAULT NULL,
  `ibu` double DEFAULT NULL,
  `ebc` double DEFAULT NULL,
  `brew_date` date DEFAULT NULL,
  `production_date` date DEFAULT NULL,
  `sweetness` varchar(12) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `carbonation` varchar(12) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_beer_entry_style` (`id`, `style_id`),
  UNIQUE KEY `uq_beer_entries_competition_id` (`competition_id`, `id`),
  KEY `idx_beer_entry_owner` (`competition_id`,`brewer_id`),
  KEY `fk_beer_entry_brewer` (`brewer_id`),
  KEY `fk_beer_entry_competition_version` (`competition_id`,`style_version_id`),
  CONSTRAINT `fk_beer_entry_style` FOREIGN KEY (`style_id`, `style_version_id`) REFERENCES `beer_styles` (`id`, `version_id`),
  CONSTRAINT `fk_beer_entry_brewer` FOREIGN KEY (`brewer_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_beer_entry_competition` FOREIGN KEY (`competition_id`) REFERENCES `competitions` (`id`),
  CONSTRAINT `fk_beer_entry_competition_version` FOREIGN KEY (`competition_id`, `style_version_id`) REFERENCES `competition_style_versions` (`competition_id`, `version_id`),
  CONSTRAINT `ck_entry_sweetness` CHECK (`sweetness` in ('DRY','SEMI_DRY','MEDIUM','SEMI_SWEET','SWEET')),
  CONSTRAINT `ck_entry_carbonation` CHECK (`carbonation` in ('STILL','PETILLANT','SPARKLING')),
  CONSTRAINT `ck_entry_measurements` CHECK (`abv` is null and `ibu` is null and `ebc` is null and `brew_date` is null and `production_date` is null and `sweetness` is null and `carbonation` is null or
                                            `abv` is not null and `ibu` is not null and `ebc` is not null and `brew_date` is not null and `abv` between 0 and 100 and `ibu` >= 0 and `ebc` >= 0 and
                                            `production_date` is null and `sweetness` is null and `carbonation` is null or
                                            `abv` is not null and `abv` between 0 and 100 and `production_date` is not null and `sweetness` is not null and `carbonation` is not null and
                                            `ibu` is null and `ebc` is null and `brew_date` is null)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `competition_result_publications` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `competition_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `published_at` datetime(6) NOT NULL,
  `unscored_entries` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `competition_id` (`competition_id`),
  CONSTRAINT `fk_result_publication_competition` FOREIGN KEY (`competition_id`) REFERENCES `competitions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `competition_result_rows` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `publication_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `entry_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `brewer_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `placing` int(11) NOT NULL,
  `entry_name` varchar(160) NOT NULL,
  `brewery_name` varchar(255) DEFAULT NULL,
  `disqualified` tinyint(1) NOT NULL DEFAULT 0,
  `average_score` double NOT NULL,
  `review_count` int(11) NOT NULL,
  `style_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `style_version_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `guideline_name` varchar(160) NOT NULL,
  `version_label` varchar(80) NOT NULL,
  `category_number` int(11) NOT NULL,
  `category_name` varchar(160) NOT NULL,
  `style_code` varchar(16) NOT NULL,
  `style_name` varchar(160) NOT NULL,
  `judging_stage` varchar(16) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_result_publication_entry` (`publication_id`,`entry_id`),
  CONSTRAINT `fk_result_row_publication` FOREIGN KEY (`publication_id`) REFERENCES `competition_result_publications` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `competition_result_reviews` (
  `result_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `review_order` int(11) NOT NULL,
  `score` int(11) NOT NULL,
  `feedback` text DEFAULT NULL,
  `round_name` varchar(160) DEFAULT NULL,
  `sheet` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`sheet`)),
  `review_date` date DEFAULT NULL,
  `round_id`     char(36) CHARACTER SET ascii COLLATE ascii_bin    DEFAULT NULL,
  `round_stage`  varchar(16) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `judge_name`   varchar(255)                                      DEFAULT NULL,
  `judge_number` int                                               DEFAULT NULL,
  PRIMARY KEY (`result_id`,`review_order`),
  CONSTRAINT `fk_result_review_row` FOREIGN KEY (`result_id`) REFERENCES `competition_result_rows` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `judging_sites` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `competition_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `version_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `category_number` int(11) NOT NULL,
  `name` varchar(160) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_judging_site_category` (`competition_id`,`version_id`,`category_number`),
  UNIQUE KEY `uq_judging_site_competition_id` (`competition_id`, `id`),
  CONSTRAINT `fk_judging_site_competition_version` FOREIGN KEY (`competition_id`, `version_id`) REFERENCES `competition_style_versions` (`competition_id`, `version_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_judging_site_category` FOREIGN KEY (`version_id`, `category_number`) REFERENCES `style_categories` (`version_id`, `category_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `judging_site_judges` (
  `site_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `judge_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (`site_id`,`judge_id`),
  KEY `fk_site_judge_user` (`judge_id`),
  CONSTRAINT `fk_site_judge_site` FOREIGN KEY (`site_id`) REFERENCES `judging_sites` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_site_judge_user` FOREIGN KEY (`judge_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE judging_panels
(
    id             CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    competition_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    site_id        CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
    name           VARCHAR(160)                                   NOT NULL,
    UNIQUE KEY uq_judging_panel_competition_id (competition_id, id),
    CONSTRAINT fk_judging_panel_site FOREIGN KEY (competition_id, site_id) REFERENCES judging_sites (competition_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_judging_panel_competition FOREIGN KEY (competition_id) REFERENCES competitions (id) ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_uca1400_ai_ci;$$

CREATE TABLE judging_panel_members
(
    panel_id        CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    judge_id        CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    member_position INT                                            NOT NULL,
    PRIMARY KEY (panel_id, judge_id),
    UNIQUE KEY uq_panel_member_position (panel_id, member_position),
    CONSTRAINT fk_panel_member_parent FOREIGN KEY (panel_id) REFERENCES judging_panels (id) ON DELETE CASCADE,
    CONSTRAINT fk_panel_member_judge FOREIGN KEY (judge_id) REFERENCES app_users (id) ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `judging_rounds` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `competition_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `site_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `stage` varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `name` varchar(160) NOT NULL,
  `closed` tinyint(1) NOT NULL DEFAULT 0,
  `panel_managed` boolean NOT NULL DEFAULT FALSE,
  `panel_id`        char(36) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_judging_round_competition_id` (`competition_id`, `id`),
  KEY `fk_judging_round_site` (`site_id`),
  CONSTRAINT `fk_judging_round_panel` FOREIGN KEY (`panel_id`) REFERENCES `judging_panels` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_judging_round_competition_site` FOREIGN KEY (`competition_id`, `site_id`) REFERENCES `judging_sites` (`competition_id`, `id`) ON DELETE CASCADE,
  CONSTRAINT `fk_judging_round_site` FOREIGN KEY (`site_id`) REFERENCES `judging_sites` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_judging_round_stage` CHECK (`stage` in ('PRELIMINARY','CATEGORY_FINAL','OVERALL_FINAL'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

-- Preserve the assigned judge IDs even if a panel or user is later removed.
CREATE TABLE judging_round_panel_members
(
    round_id        CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    judge_id        CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    member_position INT                                            NOT NULL,
    PRIMARY KEY (round_id, judge_id),
    UNIQUE KEY uq_round_panel_member_position (round_id, member_position),
    CONSTRAINT fk_round_panel_member_parent FOREIGN KEY (round_id) REFERENCES judging_rounds (id) ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `judging_round_entries` (
                                         `competition_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `round_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `entry_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (`round_id`,`entry_id`),
  KEY `fk_round_entry_entry` (`entry_id`),
                                         CONSTRAINT `fk_round_entry_competition_round` FOREIGN KEY (`competition_id`, `round_id`) REFERENCES `judging_rounds` (`competition_id`, `id`) ON DELETE CASCADE,
                                         CONSTRAINT `fk_round_entry_competition_entry` FOREIGN KEY (`competition_id`, `entry_id`) REFERENCES `beer_entries` (`competition_id`, `id`) ON DELETE CASCADE,
  CONSTRAINT `fk_round_entry_entry` FOREIGN KEY (`entry_id`) REFERENCES `beer_entries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_round_entry_round` FOREIGN KEY (`round_id`) REFERENCES `judging_rounds` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `style_entry_fields` (
  `style_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `field_order` int(11) NOT NULL,
  `field_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `label` varchar(120) NOT NULL,
  `field_type` varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `is_required` tinyint(1) NOT NULL,
  PRIMARY KEY (`style_id`,`field_order`),
  UNIQUE KEY `uq_style_entry_field` (`style_id`,`field_id`),
  CONSTRAINT `fk_style_entry_fields_style` FOREIGN KEY (`style_id`) REFERENCES `beer_styles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_style_entry_field_type` CHECK (`field_type` in ('TEXT','BASE_STYLE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `beer_entry_field_values` (
  `entry_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `style_id`      char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `field_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `field_value` text DEFAULT NULL,
  `base_style_id` char(36) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  PRIMARY KEY (`entry_id`, `field_id`),
  CONSTRAINT `fk_entry_field_values_entry` FOREIGN KEY (`entry_id`, `style_id`) REFERENCES `beer_entries` (`id`, `style_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_entry_field_definition` FOREIGN KEY (`style_id`, `field_id`) REFERENCES `style_entry_fields` (`style_id`, `field_id`),
  CONSTRAINT `fk_entry_field_base_style` FOREIGN KEY (`base_style_id`) REFERENCES `beer_styles` (`id`),
  CONSTRAINT `ck_entry_field_one_value` CHECK (`field_value` IS NULL OR `base_style_id` IS NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TABLE `judging_assignments` (
  `id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `entry_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `judge_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `score` int(11) DEFAULT NULL,
  `feedback` text DEFAULT NULL,
  `round_id` char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `sheet` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`sheet`)),
  `review_date` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_judging_round_entry_judge` (`round_id`,`entry_id`,`judge_id`),
  KEY `fk_judging_judge` (`judge_id`),
  KEY `idx_judging_assignment_entry` (`entry_id`),
  CONSTRAINT `fk_judging_assignment_round_entry` FOREIGN KEY (`round_id`, `entry_id`) REFERENCES `judging_round_entries` (`round_id`, `entry_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_judging_entry` FOREIGN KEY (`entry_id`) REFERENCES `beer_entries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_judging_judge` FOREIGN KEY (`judge_id`) REFERENCES `app_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_judging_score` CHECK (`score` between 0 and 50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;$$

CREATE TRIGGER trg_judging_round_panel_owner_insert
    BEFORE INSERT
    ON judging_rounds
    FOR EACH ROW
BEGIN
    IF NEW.competition_id IS NULL THEN
        SET NEW.competition_id = (SELECT s.competition_id FROM judging_sites s WHERE s.id = NEW.site_id);
    END IF;
    IF NEW.panel_id IS NOT NULL AND NOT EXISTS (SELECT 1
                                                FROM judging_panels p
                                                WHERE p.id = NEW.panel_id
                                                  AND p.competition_id = NEW.competition_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Judging panel must belong to the round competition';
    END IF;
END;$$


CREATE TRIGGER trg_judging_round_entry_competition
    BEFORE INSERT
    ON judging_round_entries
    FOR EACH ROW
BEGIN
    IF NEW.competition_id IS NULL THEN
        SET NEW.competition_id = (SELECT r.competition_id
                                  FROM judging_rounds r
                                  WHERE r.id = NEW.round_id);
    END IF;
END;$$


CREATE TRIGGER trg_judging_round_panel_owner_update
    BEFORE UPDATE
    ON judging_rounds
    FOR EACH ROW
BEGIN
    IF NEW.panel_id IS NOT NULL AND NOT EXISTS (SELECT 1
                                                FROM judging_panels p
                                                WHERE p.id = NEW.panel_id
                                                  AND p.competition_id = NEW.competition_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Judging panel must belong to the round competition';
    END IF;
END;$$
