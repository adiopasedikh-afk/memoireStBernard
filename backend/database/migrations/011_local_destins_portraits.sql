UPDATE destins_portraits
SET image_url = '/images/destins/madjiguene-cisse.webp'
WHERE id = 'b1c2d3e4-f5a6-7890-bcde-111111111111';

UPDATE destins_portraits
SET image_url = '/images/destins/pere-henri-coinde.jpg'
WHERE id = 'b1c2d3e4-f5a6-7890-bcde-222222222222';

UPDATE destins_portraits
SET image_url = '/images/destins/ababacar-diop.jpg'
WHERE id = 'b1c2d3e4-f5a6-7890-bcde-333333333333';

UPDATE destins_portraits
SET is_active = 0
WHERE name = 'TEST DESTIN 1';

INSERT INTO destins_portraits (id, name, role, bio, image_url, display_order, is_active)
SELECT 'b1c2d3e4-f5a6-7890-bcde-444444444444', 'Vice Président Doro Traoré', 'Ancien porte-parole de Saint-Bernard', 'Figure du collectif des sans-papiers de Saint-Bernard.', '/images/destins/doro-traore.jpg', 4, 1
WHERE NOT EXISTS (SELECT 1 FROM destins_portraits WHERE id = 'b1c2d3e4-f5a6-7890-bcde-444444444444');
