-- Boarding House Management System Database Schema
-- Generated from Laravel migrations
-- MySQL compatible

SET FOREIGN_KEY_CHECKS=0;

-- Users table (from 0001_01_01_000000_create_users_table.php)
CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Password reset tokens table (from 0001_01_01_000000_create_users_table.php)
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sessions table (from 0001_01_01_000000_create_users_table.php)
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cache table (from 0001_01_01_000001_create_cache_table.php)
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Jobs table (from 0001_01_01_000002_create_jobs_table.php)
CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Profiles table (from 2024_01_02_000001_create_profiles_table.php)
CREATE TABLE `profiles` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `full_name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `contact` varchar(255) DEFAULT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `profiles_email_unique` (`email`),
  KEY `profiles_user_id_index` (`user_id`),
  CONSTRAINT `profiles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User roles table (from 2024_01_02_000002_create_user_roles_table.php)
CREATE TABLE `user_roles` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `role` enum('owner','staff','tenant','guest') NOT NULL DEFAULT 'guest',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_roles_user_id_unique` (`user_id`),
  KEY `user_roles_user_id_index` (`user_id`),
  KEY `user_roles_role_index` (`role`),
  CONSTRAINT `user_roles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rooms table (from 2024_01_02_000003_create_rooms_table.php)
CREATE TABLE `rooms` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `room_number` varchar(255) NOT NULL,
  `type` enum('single','double','suite') NOT NULL,
  `capacity` int(11) NOT NULL,
  `rent` decimal(8,2) NOT NULL,
  `status` enum('available','occupied','maintenance') NOT NULL DEFAULT 'available',
  `description` text,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rooms_room_number_unique` (`room_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tenants table (from 2024_01_02_000004_create_tenants_table.php)
CREATE TABLE `tenants` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `profile_id` bigint(20) UNSIGNED NOT NULL,
  `room_id` bigint(20) UNSIGNED NOT NULL,
  `move_in_date` date NOT NULL,
  `contact` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `tenants_profile_id_index` (`profile_id`),
  KEY `tenants_room_id_index` (`room_id`),
  CONSTRAINT `tenants_profile_id_foreign` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tenants_room_id_foreign` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payments table (from 2024_01_02_000005_create_payments_table.php)
CREATE TABLE `payments` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) UNSIGNED NOT NULL,
  `amount` decimal(8,2) NOT NULL,
  `due_date` date NOT NULL,
  `paid_date` date DEFAULT NULL,
  `status` enum('pending','paid','overdue') NOT NULL DEFAULT 'pending',
  `method` enum('cash','bank','ewallet') NOT NULL,
  `receipt_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `payments_tenant_id_index` (`tenant_id`),
  CONSTRAINT `payments_tenant_id_foreign` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Issues table (from 2024_01_02_000006_create_issues_table.php)
CREATE TABLE `issues` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) UNSIGNED NOT NULL,
  `room_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `status` enum('Pending','Ongoing','Resolved') NOT NULL DEFAULT 'Pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `issues_tenant_id_index` (`tenant_id`),
  KEY `issues_status_index` (`status`),
  KEY `issues_created_at_index` (`created_at`),
  CONSTRAINT `issues_tenant_id_foreign` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`) ON DELETE CASCADE,
  CONSTRAINT `issues_room_id_foreign` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Messages table (from 2024_01_02_000007_create_messages_table.php)
CREATE TABLE `messages` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `issue_id` bigint(20) UNSIGNED NOT NULL,
  `sender_id` bigint(20) UNSIGNED NOT NULL,
  `body` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `messages_issue_id_index` (`issue_id`),
  KEY `messages_sender_id_index` (`sender_id`),
  KEY `messages_created_at_index` (`created_at`),
  CONSTRAINT `messages_issue_id_foreign` FOREIGN KEY (`issue_id`) REFERENCES `issues` (`id`) ON DELETE CASCADE,
  CONSTRAINT `messages_sender_id_foreign` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notifications table (from 2024_01_02_000008_create_notifications_table.php)
CREATE TABLE `notifications` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `recipient_id` bigint(20) UNSIGNED NOT NULL,
  `type` varchar(255) NOT NULL,
  `data` json NOT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notifications_recipient_id_index` (`recipient_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inquiries table (from 2024_01_02_000009_create_inquiries_table.php)
CREATE TABLE `inquiries` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(255) NOT NULL,
  `room_id` bigint(20) UNSIGNED DEFAULT NULL,
  `message` text NOT NULL,
  `status` enum('new','contacted','booked','rejected') NOT NULL DEFAULT 'new',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `inquiries_room_id_index` (`room_id`),
  CONSTRAINT `inquiries_room_id_foreign` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Activity logs table (from 2024_01_02_000010_create_activity_logs_table.php)
CREATE TABLE `activity_logs` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `subject_type` varchar(255) NOT NULL,
  `subject_id` bigint(20) UNSIGNED DEFAULT NULL,
  `action` varchar(255) NOT NULL,
  `description` text,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `activity_logs_user_id_index` (`user_id`),
  KEY `activity_logs_subject_type_subject_id_index` (`subject_type`,`subject_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User preferences table (from 2024_01_02_000011_create_user_preferences_table.php)
CREATE TABLE `user_preferences` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `setting_key` varchar(255) NOT NULL,
  `setting_value` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_preferences_user_id_setting_key_unique` (`user_id`,`setting_key`),
  KEY `user_preferences_user_id_index` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Personal access tokens table (from 2024_01_02_000012_create_personal_access_tokens_table.php)
CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sessions table (from 2026_04_26_084509_create_sessions_table.php)
-- Note: This duplicates the sessions table from the first migration - keeping only one
-- CREATE TABLE `sessions` (
--   `id` varchar(255) NOT NULL,
--   `user_id` bigint(20) UNSIGNED DEFAULT NULL,
--   `ip_address` varchar(45) DEFAULT NULL,
--   `user_agent` text,
--   `payload` longtext NOT NULL,
--   `last_activity` int(11) NOT NULL,
--   PRIMARY KEY (`id`),
--   KEY `sessions_user_id_index` (`user_id`),
--   KEY `sessions_last_activity_index` (`last_activity`)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Roles table (seeder data)
CREATE TABLE `roles` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_name_unique` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;

-- Sample seeder data (from DatabaseSeeder.php)
INSERT INTO `roles` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES
(1, 'owner', 'System owner with full access', NOW(), NOW()),
(2, 'staff', 'Staff member with limited access to issues and notifications', NOW(), NOW()),
(3, 'tenant', 'Resident of the boarding house', NOW(), NOW());

-- Sample users (from DatabaseSeeder.php)
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Jane Doe', 'jane@bhms.app', NOW(), '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, NOW(), NOW()),
(2, 'Rico Staff', 'rico@bhms.app', NOW(), '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, NOW(), NOW()),
(3, 'Maria Tenant', 'maria.s@example.com', NOW(), '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, NOW(), NOW());

-- Sample profiles (from DatabaseSeeder.php)
INSERT INTO `profiles` (`id`, `user_id`, `full_name`, `email`, `contact`, `avatar_url`, `created_at`, `updated_at`) VALUES
(1, 1, 'Jane Doe', 'jane@bhms.app', '+1234567890', NULL, NOW(), NOW()),
(2, 2, 'Rico Staff', 'rico@bhms.app', '+0987654321', NULL, NOW(), NOW()),
(3, 3, 'Maria Tenant', 'maria.s@example.com', '+1122334455', NULL, NOW(), NOW());

-- Sample user roles (from DatabaseSeeder.php)
INSERT INTO `user_roles` (`id`, `user_id`, `role`, `created_at`, `updated_at`) VALUES
(1, 1, 'owner', NOW(), NOW()),
(2, 2, 'staff', NOW(), NOW()),
(3, 3, 'tenant', NOW(), NOW());

-- Sample rooms (from DatabaseSeeder.php)
INSERT INTO `rooms` (`id`, `room_number`, `type`, `capacity`, `rent`, `status`, `description`, `created_at`, `updated_at`) VALUES
(1, '101', 'single', 1, 500.00, 'occupied', 'Cozy single room with window', NOW(), NOW()),
(2, '102', 'double', 2, 800.00, 'available', 'Spacious double room', NOW(), NOW()),
(3, '103', 'suite', 2, 1200.00, 'maintenance', 'Luxury suite with kitchenette', NOW(), NOW());

-- Sample tenants (from DatabaseSeeder.php)
INSERT INTO `tenants` (`id`, `profile_id`, `room_id`, `move_in_date`, `contact`, `created_at`, `updated_at`) VALUES
(1, 3, 1, '2026-01-15', '+1122334455', NOW(), NOW());

-- Sample payments (from DatabaseSeeder.php)
INSERT INTO `payments` (`id`, `tenant_id`, `amount`, `due_date`, `paid_date`, `status`, `method`, `receipt_url`, `created_at`, `updated_at`) VALUES
(1, 1, 500.00, '2026-05-05', '2026-05-03', 'paid', 'bank', NULL, NOW(), NOW()),
(2, 1, 500.00, '2026-04-05', '2026-04-03', 'paid', 'bank', NULL, NOW(), NOW()),
(3, 1, 500.00, '2026-03-05', NULL, 'overdue', 'bank', NULL, NOW(), NOW());

-- Sample issues (from DatabaseSeeder.php)
INSERT INTO `issues` (`id`, `tenant_id`, `room_id`, `title`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Leaky faucet', 'Resolved', NOW(), NOW()),
(2, 1, 1, 'No hot water', 'Pending', NOW(), NOW()),
(3, 1, 1, 'WiFi slow', 'Ongoing', NOW(), NOW());

-- Sample notifications (from DatabaseSeeder.php)
INSERT INTO `notifications` (`id`, `recipient_id`, `type`, `data`, `read_at`, `created_at`, `updated_at`) VALUES
(1, 1, 'payment_reminder', '{\"amount\": 500.00, \"due_date\": \"2026-05-05\"}', NULL, NOW(), NOW()),
(2, 3, 'issue_update', '{\"issue_id\": 2, \"action\": \"status_changed\", \"status\": \"in_progress\"}', NULL, NOW(), NOW());

-- Sample inquiries (from DatabaseSeeder.php)
INSERT INTO `inquiries` (`id`, `name`, `email`, `phone`, `room_id`, `message`, `status`, `created_at`, `updated_at`) VALUES
(1, 'John Smith', 'john@example.com', '+1234567890', 2, 'Is room 102 still available for June?', 'new', NOW(), NOW()),
(2, 'Lisa Brown', 'lisa@example.com', '+0987654321', NULL, 'Looking for a single room for my daughter', 'contacted', NOW(), NOW());
