-- VIKING STORE — database schema
-- Import via phpMyAdmin or: mysql -u root -p < db.sql

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `variants`;
DROP TABLE IF EXISTS `flavors`;
DROP TABLE IF EXISTS `products`;

CREATE TABLE `products` (
  `id`              VARCHAR(120) NOT NULL,
  `name`            VARCHAR(200) NOT NULL,
  `brand`           VARCHAR(120) DEFAULT NULL,
  `category`        VARCHAR(120) DEFAULT NULL,
  `badge`           VARCHAR(60)  DEFAULT NULL,
  `tagline`         VARCHAR(300) DEFAULT NULL,
  `description`     TEXT DEFAULT NULL,
  `name_ar`         VARCHAR(200) DEFAULT NULL,
  `brand_ar`        VARCHAR(120) DEFAULT NULL,
  `tagline_ar`      VARCHAR(300) DEFAULT NULL,
  `description_ar`  TEXT DEFAULT NULL,
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- flavors (variant level 1 — Color)
-- ---------------------------------------------------------------------------
CREATE TABLE `flavors` (
  `id`          INT NOT NULL AUTO_INCREMENT,
  `product_id`  VARCHAR(120) NOT NULL,
  `name`        VARCHAR(120) NOT NULL,
  `image`       MEDIUMTEXT,
  `sort_order`  INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_flavors_product` (`product_id`),
  CONSTRAINT `fk_flavors_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- variants (variant level 2 — Size)
-- ---------------------------------------------------------------------------
CREATE TABLE `variants` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `flavor_id`  INT NOT NULL,
  `weight`     VARCHAR(60) NOT NULL,
  `price`      INT NOT NULL DEFAULT 0,
  `stock`      INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_variants_flavor` (`flavor_id`),
  CONSTRAINT `fk_variants_flavor` FOREIGN KEY (`flavor_id`) REFERENCES `flavors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------
CREATE TABLE `orders` (
  `id`              INT NOT NULL AUTO_INCREMENT,
  `ref`             VARCHAR(30) NOT NULL,
  `first_name`      VARCHAR(120) NOT NULL,
  `last_name`       VARCHAR(120) NOT NULL,
  `phone`           VARCHAR(40) NOT NULL,
  `wilaya`          VARCHAR(120) NOT NULL,
  `city`            VARCHAR(120) NOT NULL,
  `address`         VARCHAR(300) DEFAULT NULL,
  `delivery_type`   ENUM('home','office') NOT NULL DEFAULT 'office',
  `subtotal`        INT NOT NULL DEFAULT 0,
  `delivery_cost`   INT NOT NULL DEFAULT 0,
  `total`           INT NOT NULL DEFAULT 0,
  `payment`         VARCHAR(80) NOT NULL DEFAULT 'Cash on delivery',
  `status`          ENUM('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
  `placed_at`       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `stock_deducted`  TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_orders_ref` (`ref`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- order_items
-- ---------------------------------------------------------------------------
CREATE TABLE `order_items` (
  `id`          INT NOT NULL AUTO_INCREMENT,
  `order_id`    INT NOT NULL,
  `product_id`  VARCHAR(120) DEFAULT NULL,
  `name`        VARCHAR(200) NOT NULL,
  `brand`       VARCHAR(120) DEFAULT NULL,
  `flavor`      VARCHAR(120) DEFAULT NULL,
  `weight`      VARCHAR(60) DEFAULT NULL,
  `price`       INT NOT NULL DEFAULT 0,
  `qty`         INT NOT NULL DEFAULT 1,
  `image`       MEDIUMTEXT,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order` (`order_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------------
-- seed data (demo)
-- ---------------------------------------------------------------------------
INSERT INTO `products` (`id`, `name`, `brand`, `category`, `badge`, `tagline`, `description`, `name_ar`, `brand_ar`, `tagline_ar`, `description_ar`) VALUES
('raider-oxford-shirt', 'Raider Oxford Shirt', 'VIKING STORE', 'Shirts', 'New', 'Rugged cotton, built for the long haul.', 'A heavyweight oxford shirt cut from brushed cotton twill. Reinforced seams and a rugged collar hold their shape wash after wash.', 'قميص رايدر أكسفورد', 'فايكنغ ستور', 'قطن متين، مصمم ليدوم طويلاً.', 'قميص أكسفورد ثقيل الوزن مصنوع من قطن مصقول. الغرز المقواة وياقة متينة تحافظ على شكلها بعد كل غسلة.'),
('longship-denim-jeans', 'Longship Denim Jeans', 'VIKING STORE', 'Jeans', 'Bestseller', 'Straight-leg denim that ages with you.', 'Selvedge-style denim in a classic straight cut. Built with a reinforced waistband and tapered ankle for an everyday fit.', 'جينز لونغشيب دنيم', 'فايكنغ ستور', 'جينز مستقيم يتحمل مرور الزمن.', 'جينز بقصة مستقيمة كلاسيكية. حزام مقوى وكاحل ضيق قليلاً لملاءمة يومية مريحة.'),
('berserker-bomber-jacket', 'Berserker Bomber Jacket', 'VIKING STORE', 'Jackets', 'Limited', 'Windproof shell with a quilted lining.', 'A street-ready bomber with a windproof outer shell, quilted lining and ribbed cuffs for cold-weather coverage.', 'جاكيت بيرسيركر بومبر', 'فايكنغ ستور', 'واقٍ من الرياح مع بطانة مبطنة.', 'جاكيت بومبر جاهز للشارع بغلاف خارجي واقٍ من الرياح، وبطانة مبطنة وأساور مضلعة للطقس البارد.'),
('drakkar-runner-shoes', 'Drakkar Runner Shoes', 'VIKING STORE', 'Shoes', NULL, 'Lightweight trainers for daily wear.', 'A low-profile sneaker with a breathable mesh upper and cushioned midsole built for all-day comfort.', 'حذاء دراكار رنر', 'فايكنغ ستور', 'حذاء رياضي خفيف للاستخدام اليومي.', 'حذاء رياضي منخفض بجزء علوي شبكي قابل للتنفس ونعل أوسط مبطن مصمم للراحة طوال اليوم.'),
('einherjar-leather-belt', 'Einherjar Leather Belt', 'VIKING STORE', 'Accessories', NULL, 'Full-grain leather, brushed steel buckle.', 'A full-grain leather belt finished with a brushed steel buckle. Hand-cut and stitched for a lifetime of daily use.', 'حزام إينهرجار الجلدي', 'فايكنغ ستور', 'جلد طبيعي كامل مع إبزيم فولاذي.', 'حزام من الجلد الطبيعي الكامل مزين بإبزيم من الفولاذ المصقول. مقطوع ومخيط يدوياً ليدوم طويلاً.');

INSERT INTO `flavors` (`product_id`, `name`, `image`, `sort_order`) VALUES
('raider-oxford-shirt', 'Slate Grey', 'assets/img/logo.png', 0),
('raider-oxford-shirt', 'Off White', 'assets/img/logo.png', 1),
('longship-denim-jeans', 'Raw Indigo', 'assets/img/logo.png', 0),
('longship-denim-jeans', 'Washed Black', 'assets/img/logo.png', 1),
('berserker-bomber-jacket', 'Onyx Black', 'assets/img/logo.png', 0),
('drakkar-runner-shoes', 'Storm Grey', 'assets/img/logo.png', 0),
('einherjar-leather-belt', 'Dark Brown', 'assets/img/logo.png', 0);

INSERT INTO `variants` (`flavor_id`, `weight`, `price`, `stock`) VALUES
(1, 'S', 3900, 12), (1, 'M', 3900, 18), (1, 'L', 3900, 15), (1, 'XL', 3900, 7),
(2, 'S', 3900, 10), (2, 'M', 3900, 14), (2, 'L', 3900, 9),  (2, 'XL', 3900, 5),
(3, '30', 5900, 8),  (3, '32', 5900, 14), (3, '34', 5900, 11), (3, '36', 5900, 6),
(4, '30', 5900, 6),  (4, '32', 5900, 9),  (4, '34', 5900, 7),
(5, 'M', 8900, 9),   (5, 'L', 8900, 12),  (5, 'XL', 8900, 6),
(6, '40', 6900, 5),  (6, '41', 6900, 8),  (6, '42', 6900, 10), (6, '43', 6900, 7), (6, '44', 6900, 4),
(7, 'One Size', 2500, 25);
