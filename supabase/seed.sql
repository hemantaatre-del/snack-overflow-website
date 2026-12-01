-- Initial catalogue. All prices/stock are STARTING VALUES: edit them in /admin.

insert into public.categories (slug,name,description,sort_order) values
('healthy-chips','Healthy Chips','Crunchy 200 g chips made from vegetables and millets.',0),
('banana-wafers','Banana Wafers','Thin, crispy banana chips in five flavours.',1),
('khakhra','Khakhra','Roasted khakhra in bold, ready-to-munch flavours.',2),
('roasted-chana','Roasted Chana / Futane','Crunchy roasted chana tossed in tangy masalas.',3),
('special','Special Products','Small-batch specials from our kitchen.',4)
on conflict (slug) do nothing;

insert into public.products (sku,slug,name,category_id,flavour,description,ingredients,net_weight,mrp,price,stock,best_before,storage_info,is_featured,is_bestseller,seo_title,seo_description) values
('SO-HC-BROC','broccoli-chips','Broccoli Chips',(select id from public.categories where slug='healthy-chips'),null,'Broccoli Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.',null,'200 g',220,220,20,null,null,true,false,'Broccoli Chips | Snack Overflow','Broccoli Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.'),
('SO-HC-BEET','beetroot-chips','Beetroot Chips',(select id from public.categories where slug='healthy-chips'),null,'Beetroot Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.',null,'200 g',170,170,20,null,null,true,false,'Beetroot Chips | Snack Overflow','Beetroot Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.'),
('SO-HC-MULT','multigrain-chips','Multigrain Chips',(select id from public.categories where slug='healthy-chips'),null,'Multigrain Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.',null,'200 g',170,170,20,null,null,true,false,'Multigrain Chips | Snack Overflow','Multigrain Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.'),
('SO-HC-RAGI','ragi-chips','Ragi Chips',(select id from public.categories where slug='healthy-chips'),null,'Ragi Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.',null,'200 g',170,170,20,null,null,true,false,'Ragi Chips | Snack Overflow','Ragi Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.'),
('SO-HC-JOWR','jowar-chips','Jowar Chips',(select id from public.categories where slug='healthy-chips'),null,'Jowar Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.',null,'200 g',170,170,20,null,null,true,false,'Jowar Chips | Snack Overflow','Jowar Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.'),
('SO-HC-JMET','jowar-methi-chips','Jowar Methi Chips',(select id from public.categories where slug='healthy-chips'),null,'Jowar Methi Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.',null,'200 g',170,170,20,null,null,false,false,'Jowar Methi Chips | Snack Overflow','Jowar Methi Chips in a 200 g pack. Seasoned, no artificial colours, 100% veg.'),
('SO-BW-SALT','banana-wafers-salted','Banana Wafers – Salted',(select id from public.categories where slug='banana-wafers'),'Salted','Thin and crispy salted banana wafers in a 120 g pack. No artificial colours, 100% veg.',null,'120 g',100,100,20,null,null,true,false,'Banana Wafers – Salted | Snack Overflow','Thin and crispy salted banana wafers in a 120 g pack. No artificial colours, 100% veg.'),
('SO-BW-MASA','banana-wafers-masala','Banana Wafers – Masala',(select id from public.categories where slug='banana-wafers'),'Masala','Thin and crispy masala banana wafers in a 120 g pack. No artificial colours, 100% veg.',null,'120 g',100,100,20,null,null,true,false,'Banana Wafers – Masala | Snack Overflow','Thin and crispy masala banana wafers in a 120 g pack. No artificial colours, 100% veg.'),
('SO-BW-BPEP','banana-wafers-black-pepper','Banana Wafers – Black Pepper',(select id from public.categories where slug='banana-wafers'),'Black Pepper','Thin and crispy black pepper banana wafers in a 120 g pack. No artificial colours, 100% veg.',null,'120 g',100,100,20,null,null,true,false,'Banana Wafers – Black Pepper | Snack Overflow','Thin and crispy black pepper banana wafers in a 120 g pack. No artificial colours, 100% veg.'),
('SO-BW-TCHI','banana-wafers-tomato-chilli','Banana Wafers – Tomato Chilli',(select id from public.categories where slug='banana-wafers'),'Tomato Chilli','Thin and crispy tomato chilli banana wafers in a 120 g pack. No artificial colours, 100% veg.',null,'120 g',100,100,20,null,null,false,false,'Banana Wafers – Tomato Chilli | Snack Overflow','Thin and crispy tomato chilli banana wafers in a 120 g pack. No artificial colours, 100% veg.'),
('SO-BW-PUDI','banana-wafers-pudina','Banana Wafers – Pudina',(select id from public.categories where slug='banana-wafers'),'Pudina','Thin and crispy pudina banana wafers in a 120 g pack. No artificial colours, 100% veg.',null,'120 g',100,100,20,null,null,true,false,'Banana Wafers – Pudina | Snack Overflow','Thin and crispy pudina banana wafers in a 120 g pack. No artificial colours, 100% veg.'),
('SO-KH-PERI','khakhra-peri-peri','Khakhra – Peri Peri',(select id from public.categories where slug='khakhra'),'Peri Peri','Roasted Peri Peri khakhra, a crunchy anytime snack.',null,null,35,35,20,null,null,false,false,'Khakhra – Peri Peri | Snack Overflow','Roasted Peri Peri khakhra, a crunchy anytime snack.'),
('SO-KH-PIZZ','khakhra-pizza','Khakhra – Pizza',(select id from public.categories where slug='khakhra'),'Pizza','Roasted Pizza khakhra, a crunchy anytime snack.',null,null,35,35,20,null,null,false,false,'Khakhra – Pizza | Snack Overflow','Roasted Pizza khakhra, a crunchy anytime snack.'),
('SO-KH-CHEE','khakhra-cheese','Khakhra – Cheese',(select id from public.categories where slug='khakhra'),'Cheese','Roasted Cheese khakhra, a crunchy anytime snack.',null,null,35,35,20,null,null,false,false,'Khakhra – Cheese | Snack Overflow','Roasted Cheese khakhra, a crunchy anytime snack.'),
('SO-KH-SCHE','khakhra-schezwan','Khakhra – Schezwan',(select id from public.categories where slug='khakhra'),'Schezwan','Roasted Schezwan khakhra, a crunchy anytime snack.',null,null,35,35,20,null,null,false,false,'Khakhra – Schezwan | Snack Overflow','Roasted Schezwan khakhra, a crunchy anytime snack.'),
('SO-KH-LIMB','khakhra-limbu-mari','Khakhra – Limbu Mari',(select id from public.categories where slug='khakhra'),'Limbu Mari','Roasted Limbu Mari khakhra, a crunchy anytime snack.',null,null,35,35,20,null,null,false,false,'Khakhra – Limbu Mari | Snack Overflow','Roasted Limbu Mari khakhra, a crunchy anytime snack.'),
('SO-KH-MAGG','khakhra-maggi-masala','Khakhra – Maggi Masala',(select id from public.categories where slug='khakhra'),'Maggi Masala','Roasted Maggi Masala khakhra, a crunchy anytime snack.',null,null,35,35,20,null,null,false,false,'Khakhra – Maggi Masala | Snack Overflow','Roasted Maggi Masala khakhra, a crunchy anytime snack.'),
('SO-RC-PERI','roasted-chana-peri-peri','Roasted Chana – Peri Peri',(select id from public.categories where slug='roasted-chana'),'Peri Peri','Crunchy roasted chana (futane), Peri Peri flavour.',null,null,45,45,20,null,null,false,false,'Roasted Chana – Peri Peri | Snack Overflow','Crunchy roasted chana (futane), Peri Peri flavour.'),
('SO-RC-CHMA','roasted-chana-cheese-masala','Roasted Chana – Cheese Masala',(select id from public.categories where slug='roasted-chana'),'Cheese Masala','Crunchy roasted chana (futane), Cheese Masala flavour.',null,null,45,45,20,null,null,false,false,'Roasted Chana – Cheese Masala | Snack Overflow','Crunchy roasted chana (futane), Cheese Masala flavour.'),
('SO-RC-PUMA','roasted-chana-pudina-masala','Roasted Chana – Pudina Masala',(select id from public.categories where slug='roasted-chana'),'Pudina Masala','Crunchy roasted chana (futane), Pudina Masala flavour.',null,null,45,45,20,null,null,false,false,'Roasted Chana – Pudina Masala | Snack Overflow','Crunchy roasted chana (futane), Pudina Masala flavour.'),
('SO-RC-CHAT','roasted-chana-chatpata-masala','Roasted Chana – Chatpata Masala',(select id from public.categories where slug='roasted-chana'),'Chatpata Masala','Crunchy roasted chana (futane), Chatpata Masala flavour.','Roasted Chana, Edible Oil, Seasoning',null,45,45,20,'6 months from packing date',null,true,false,'Roasted Chana – Chatpata Masala | Snack Overflow','Crunchy roasted chana (futane), Chatpata Masala flavour.'),
('SO-RC-PLAI','roasted-chana-plain','Roasted Chana – Plain',(select id from public.categories where slug='roasted-chana'),'Plain','Crunchy roasted chana (futane), Plain flavour.',null,null,45,45,20,null,null,false,false,'Roasted Chana – Plain | Snack Overflow','Crunchy roasted chana (futane), Plain flavour.'),
('SO-SP-JLT','jaggery-lemon-tea','Jaggery Lemon Tea',(select id from public.categories where slug='special'),null,'Tea with lemon and jaggery, packed in a 100 g resealable pouch.','Tea, Lemon, Jaggery','100 g',75,75,20,'12 months from packaging','Store in a cool and dry place.',true,false,'Jaggery Lemon Tea | Snack Overflow','Tea with lemon and jaggery, packed in a 100 g resealable pouch.')
on conflict (sku) do nothing;

insert into public.product_images (product_id,path,alt,sort_order)
select p.id,v.path,v.alt,v.ord from (values
('broccoli-chips','/products/chips-broccoli.webp','Broccoli Chips',0),
('beetroot-chips','/products/chips-beetroot.webp','Beetroot Chips',0),
('multigrain-chips','/products/chips-multigrain.webp','Multigrain Chips',0),
('ragi-chips','/products/chips-ragi.webp','Ragi Chips',0),
('jowar-chips','/products/chips-jowar.webp','Jowar Chips',0),
('banana-wafers-salted','/products/banana-salted.webp','Banana Wafers – Salted',0),
('banana-wafers-masala','/products/banana-masala.webp','Banana Wafers – Masala',0),
('banana-wafers-black-pepper','/products/banana-black-pepper.webp','Banana Wafers – Black Pepper',0),
('banana-wafers-black-pepper','/products/banana-black-pepper-2.webp','Banana Wafers – Black Pepper',1),
('banana-wafers-pudina','/products/banana-pudina.webp','Banana Wafers – Pudina',0),
('roasted-chana-chatpata-masala','/products/chana-chatpata-masala.webp','Roasted Chana – Chatpata Masala',0),
('jaggery-lemon-tea','/products/jaggery-lemon-tea.webp','Jaggery Lemon Tea',0)
) as v(slug,path,alt,ord) join public.products p on p.slug=v.slug
where not exists (select 1 from public.product_images i where i.product_id=p.id);

insert into public.settings (key,value) values
('announcement','"Fresh snacks from Nashik. Order on WhatsApp for quick confirmation!"'::jsonb),
('whatsapp','"919403386369"'::jsonb),
('instagram','"https://instagram.com/snack_overflow21"'::jsonb),
('delivery_charge','20'::jsonb),
('delivery_radius_km','5'::jsonb),
('pickup_enabled','true'::jsonb),
('hero_title','"Crunch Into Happiness!"'::jsonb),
('hero_subtitle','"Healthy chips, banana wafers, khakhra and roasted chana, freshly packed in Nashik."'::jsonb),
('address','"Nashik, Maharashtra, India"'::jsonb),
('low_stock_threshold','5'::jsonb)
on conflict (key) do nothing;
