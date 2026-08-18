-- ConsoleTimeline — données de départ
-- À exécuter après schema.sql

insert into brands (id, name, color) values
  ('sony',      'Sony',      '#0B6EF4'),
  ('microsoft', 'Microsoft', '#3AB54A'),
  ('nintendo',  'Nintendo',  '#E4000F'),
  ('sega',      'Sega',      '#1B4FE0')
on conflict (id) do nothing;

insert into consoles
  (id, brand_id, gamme, name, tagline, release_date, price, marquant, generation, cpu, gpu, storage_gb, max_resolution, ray_tracing, backward_compat, media_format, online_service, units_sold_million, weight_g)
values
  -- Sony — PlayStation
  ('ps1', 'sony', 'PlayStation', 'PlayStation', 'Sony entre dans le jeu vidéo et impose le CD-ROM', '1994-12-03', 299, true, 5, '33.8 MHz R3000A', 'GPU 2D/3D dédié', 0.5, '480i', false, false, 'CD-ROM', '—', 102.49, 1500),
  ('ps2', 'sony', 'PlayStation', 'PlayStation 2', 'La console la plus vendue de l''histoire', '2000-03-04', 299, true, 6, '294 MHz Emotion Engine', 'Graphics Synthesizer', 0.008, '480p', false, true, 'DVD', '—', 155, 2100),
  ('ps3', 'sony', 'PlayStation', 'PlayStation 3', 'Le Cell Broadband Engine et le Blu-ray dans le salon', '2006-11-11', 499, true, 7, '3.2 GHz Cell BE', 'RSX @ 550 MHz', 20, '1080p', false, true, 'Blu-ray', 'PSN', 87.4, 5000),
  ('ps4', 'sony', 'PlayStation', 'PlayStation 4', 'Le retour au x86 et la victoire de génération face à Xbox One', '2013-11-15', 399, true, 8, '1.6 GHz AMD Jaguar 8-cœurs', 'AMD GCN 1.84 TFLOPS', 500, '1080p', false, false, 'Blu-ray', 'PSN', 117.2, 2800),
  ('ps4pro', 'sony', 'PlayStation', 'PlayStation 4 Pro', 'Le premier palier "4K" de mi-génération', '2016-11-10', 399, false, 8, '2.1 GHz AMD Jaguar 8-cœurs', 'AMD GCN 4.2 TFLOPS', 1000, '4K', false, true, 'Blu-ray', 'PSN', 117.2, 3300),
  ('ps5', 'sony', 'PlayStation', 'PlayStation 5', 'Le SSD ultra-rapide et le ray tracing arrivent chez Sony', '2020-11-12', 499, true, 9, '3.5 GHz AMD Zen 2 8-cœurs', 'AMD RDNA 2 10.28 TFLOPS', 825, '4K', true, true, 'Blu-ray UHD', 'PSN', 75, 4500),
  ('ps5pro', 'sony', 'PlayStation', 'PlayStation 5 Pro', 'Le ray tracing accéléré et le PSSR pour finir la génération', '2024-11-07', 699, true, 9, '3.85 GHz AMD Zen 2 8-cœurs', 'AMD RDNA 2 16.7 TFLOPS', 2000, '4K', true, true, 'Blu-ray UHD', 'PSN', null, 3200),
  -- Sony — PSP / Vita (portables)
  ('psp', 'sony', 'PlayStation Portable', 'PSP', 'Sony s''attaque au marché portable dominé par Nintendo', '2004-12-12', 249, true, null, '333 MHz MIPS R4000', 'GPU dédié', 0.032, '480x272', false, false, 'UMD', '—', 82, 280),
  ('psvita', 'sony', 'PlayStation Portable', 'PS Vita', 'L''écran OLED et les deux joysticks analogiques nomades', '2011-12-17', 249, false, null, '4x ARM Cortex-A9', 'PowerVR SGX543MP4+', 0.001, '960x544', false, false, 'Carte Vita', 'PSN', 16, 260),

  -- Microsoft — Xbox
  ('xbox', 'microsoft', 'Xbox', 'Xbox', 'Microsoft entre dans le salon avec un PC déguisé en console', '2001-11-15', 299, true, 6, '733 MHz Intel Pentium III', 'NV2A ~233 MHz', 8, '480p', false, false, 'DVD', 'Xbox Live', 24, 3860),
  ('xbox360', 'microsoft', 'Xbox', 'Xbox 360', 'Le Xbox Live change le jeu en ligne sur console', '2005-11-22', 299, true, 7, '3.2 GHz Xenon tri-cœurs', 'Xenos 240 GFLOPS', 20, '1080p', false, false, 'DVD', 'Xbox Live', 84, 3500),
  ('xboxone', 'microsoft', 'Xbox', 'Xbox One', 'Le pari du "tout-en-un" salon qui a coûté cher au lancement', '2013-11-22', 499, false, 8, '1.75 GHz AMD Jaguar 8-cœurs', 'AMD GCN 1.31 TFLOPS', 500, '1080p', false, false, 'Blu-ray', 'Xbox Live', 51, 3600),
  ('xboxonex', 'microsoft', 'Xbox', 'Xbox One X', 'La console 4K native la plus puissante de sa génération', '2017-11-07', 499, true, 8, '2.3 GHz AMD Jaguar 8-cœurs', 'AMD GCN 6 TFLOPS', 1000, '4K', false, true, 'Blu-ray UHD', 'Xbox Live', 51, 3800),
  ('xboxseriesx', 'microsoft', 'Xbox', 'Xbox Series X', 'Le retour à la course à la puissance brute face à la PS5', '2020-11-10', 499, true, 9, '3.8 GHz AMD Zen 2 8-cœurs', 'AMD RDNA 2 12.15 TFLOPS', 1000, '4K', true, true, 'Blu-ray UHD', 'Xbox Live', 28, 4450),
  ('xboxseriess', 'microsoft', 'Xbox', 'Xbox Series S', 'La génération actuelle version compacte et abordable', '2020-11-10', 299, true, 9, '3.6 GHz AMD Zen 2 8-cœurs', 'AMD RDNA 2 4 TFLOPS', 512, '1440p', true, true, 'Digital', 'Xbox Live', 28, 1930),

  -- Nintendo — grandes lignées salon + hybride
  ('nes', 'nintendo', 'NES', 'NES', 'La console qui a relancé le jeu vidéo après le krach de 1983', '1985-10-18', 199, true, 3, '1.79 MHz Ricoh 2A03', 'PPU dédié', null, '240p', false, false, 'Cartouche', '—', 61.91, 1000),
  ('snes', 'nintendo', 'SNES', 'Super Nintendo', 'Mode 7 et la bataille des bits contre la Mega Drive', '1990-11-21', 199, true, 4, '3.58 MHz Ricoh 5A22', 'PPU1/PPU2', null, '240p', false, false, 'Cartouche', '—', 49.1, 1250),
  ('n64', 'nintendo', 'Nintendo 64', 'Nintendo 64', 'La 3D grand public et le stick analogique généralisé', '1996-06-23', 199, true, 5, '93.75 MHz NEC VR4300', 'SGI Reality Coprocessor', 0.004, '480i', false, false, 'Cartouche', '—', 32.93, 1100),
  ('gamecube', 'nintendo', 'GameCube', 'GameCube', 'Le mini-disque et la manette culte à croix asymétrique', '2001-09-14', 199, false, 6, '486 MHz IBM Gekko', 'ATI Flipper', 0.043, '480p', false, false, 'Mini-DVD', '—', 21.74, 1500),
  ('wii', 'nintendo', 'Wii', 'Wii', 'La manette gestuelle qui a fait entrer les non-joueurs dans le salon', '2006-11-19', 249, true, 7, '729 MHz IBM Broadway', 'ATI Hollywood', 0.512, '480p', false, true, 'DVD', 'Nintendo Wi-Fi', 101.63, 1200),
  ('wiiu', 'nintendo', 'Wii U', 'Wii U', 'Le double écran mal compris qui a préfiguré la Switch', '2012-11-18', 299, false, 8, '1.24 GHz IBM Espresso', 'AMD Radeon Latte', 32, '1080p', false, true, 'Disque optique', 'Nintendo Network', 13.56, 1500),
  ('switch', 'nintendo', 'Switch', 'Nintendo Switch', 'L''hybride salon/portable qui a relancé Nintendo', '2017-03-03', 299, true, 8, 'ARM Cortex-A57', 'Nvidia Custom Tegra', 32, '1080p', false, false, 'Cartouche', 'Nintendo Switch Online', 152, 398),
  ('switcholed', 'nintendo', 'Switch', 'Nintendo Switch OLED', 'L''écran OLED et le meilleur mode portable de la gamme', '2021-10-08', 349, false, 8, 'ARM Cortex-A57', 'Nvidia Custom Tegra', 64, '1080p', false, false, 'Cartouche', 'Nintendo Switch Online', 152, 420),
  ('switch2', 'nintendo', 'Switch', 'Nintendo Switch 2', 'Le bond de puissance et l''écran 120 Hz pour l''hybride', '2025-06-05', 449, true, 9, 'ARM Cortex-A78C', 'Nvidia Custom Ampere', 256, '4K (docké)', true, true, 'Cartouche', 'Nintendo Switch Online', null, 401),

  -- Sega — lignée historique
  ('mastersystem', 'sega', 'Master System', 'Master System', 'Le rival de la NES qui a dominé l''Europe et le Brésil', '1985-10-20', 199, false, 3, '3.58 MHz Zilog Z80', 'VDP dédié', null, '240p', false, false, 'Cartouche', '—', 13, 1450),
  ('megadrive', 'sega', 'Mega Drive', 'Mega Drive', '"Genesis does what Nintendon''t" — la guerre des consoles 16 bits', '1988-10-29', 189, true, 4, '7.6 MHz Motorola 68000', 'VDP dédié', null, '240p', false, false, 'Cartouche', '—', 30.75, 1200),
  ('saturn', 'sega', 'Saturn', 'Saturn', 'La complexité 2D/3D qui a coûté la course à Sega face à la PS1', '1994-11-22', 399, false, 5, '28.6 MHz x2 Hitachi SH-2', 'VDP1/VDP2', null, '480i', false, false, 'CD-ROM', '—', 9.26, 1500),
  ('dreamcast', 'sega', 'Dreamcast', 'Dreamcast', 'En avance sur son temps, la dernière console Sega', '1998-11-27', 199, true, 6, '200 MHz Hitachi SH-4', 'PowerVR2', 0.008, '480p', false, false, 'GD-ROM', 'SegaNet', 9.13, 1900)
on conflict (id) do nothing;
