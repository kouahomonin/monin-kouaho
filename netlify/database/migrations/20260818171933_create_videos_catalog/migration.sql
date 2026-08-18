CREATE TABLE "videos" (
	"id" serial PRIMARY KEY,
	"title" text NOT NULL,
	"platform" text DEFAULT 'YouTube' NOT NULL,
	"youtube_id" text NOT NULL,
	"access_mode" text DEFAULT 'courant' NOT NULL,
	"price_cents" integer DEFAULT 299 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

INSERT INTO "videos" ("title", "platform", "youtube_id", "access_mode", "price_cents") VALUES
('10 commandements de notre père céleste', 'YouTube', '6d1ewX78rrw', 'courant', 299),
('Retour dans le futur', 'YouTube', 'dQw4w9WgXcQ', 'premium', 999),
('Lettre à une femme', 'Instagram', '9bZkp7q19f0', 'courant', 299),
('Prototype casque vidéo connecté', 'YouTube', 'kJQP7kiw5Fk', 'premium', 999),
('Plug m''a dit fait le move', 'Facebook', 'RgKAFK5djSk', 'courant', 299),
('Président roi', 'YouTube', 'OPf0YbXqDm0', 'exclusif', 2499),
('Général au rapport', 'Instagram', '09R8_2nJtjg', 'premium', 999),
('Ta beauté me rend fou', 'YouTube', 'hT_nvWreIhg', 'courant', 299);
