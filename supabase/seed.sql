-- Seed data for Almudyaf event rental & shop

INSERT INTO event_categories (name_ar, name_en, slug, description_ar, description_en, icon, sort_order) VALUES
('حفلات الزفاف', 'Weddings', 'weddings', 'مستلزمات الزفاف الفاخرة من الكراسي والطاولات إلى الضيافة والإضاءة', 'Premium wedding supplies from chairs and tables to hospitality and lighting', 'heart', 1),
('الخطوبة', 'Engagements', 'engagements', 'تجهيزات أنيقة لحفلات الخطوبة والملكة', 'Elegant setups for engagement celebrations', 'gem', 2),
('أعياد الميلاد', 'Birthdays', 'birthdays', 'ديكور وأدوات تقديم لحفلات الميلاد', 'Decor and serving pieces for birthday parties', 'cake', 3),
('حفلات التخرج', 'Graduation', 'graduation', 'تجهيزات تليق بفرحة التخرج', 'Setups worthy of graduation celebrations', 'graduation-cap', 4),
('حفلات الأطفال', 'Kids Parties', 'kids-parties', 'مستلزمات آمنة ومبهجة لحفلات الأطفال', 'Safe and joyful supplies for children parties', 'baby', 5),
('المناسبات العائلية', 'Family Occasions', 'family', 'جلسات عائلية وضيافة سعودية أصيلة', 'Family gatherings with authentic Saudi hospitality', 'users', 6),
('المناسبات الرسمية', 'Formal Events', 'formal', 'تجهيز راقٍ للمناسبات الرسمية والاستقبالات', 'Refined setups for formal receptions', 'sparkles', 7),
('الفعاليات والشركات', 'Corporate Events', 'corporate', 'معدات احترافية لفعاليات الشركات', 'Professional equipment for corporate events', 'building-2', 8),
('الضيافة', 'Hospitality', 'hospitality', 'أدوات الضيافة والتقديم على أصول الكرم السعودي', 'Hospitality and serving pieces in the Saudi tradition', 'utensils', 9),
('المناسبات الخارجية', 'Outdoor Events', 'outdoor', 'جلسات وإضاءة ومعدات للمناسبات في الهواء الطلق', 'Seating, lighting, and equipment for outdoor events', 'tent', 10)
ON CONFLICT (slug) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  description_ar = EXCLUDED.description_ar,
  description_en = EXCLUDED.description_en,
  icon = EXCLUDED.icon,
  sort_order = EXCLUDED.sort_order;

INSERT INTO product_categories (name_ar, name_en, slug, description_ar, description_en, icon, sort_order) VALUES
('الكراسي', 'Chairs', 'chairs', 'كراسي ملكية وكراسي مناسبات', 'Royal and banquet chairs', 'armchair', 1),
('الطاولات', 'Tables', 'tables', 'طاولات دائرية وطاولات بوفيه', 'Round and buffet tables', 'table', 2),
('المفارش', 'Linens', 'linens', 'مفارش طاولات فاخرة', 'Premium table linens', 'layout', 3),
('أدوات الضيافة', 'Hospitality Sets', 'hospitality-sets', 'أطقم ضيافة سعودية كاملة', 'Complete Saudi hospitality sets', 'utensils', 4),
('الأطباق', 'Plates', 'plates', 'أطباق تقديم فاخرة', 'Premium serving plates', 'circle', 5),
('الكؤوس', 'Glassware', 'glasses', 'كؤوس وأطقم كاسات', 'Glasses and drinkware sets', 'wine', 6),
('أدوات التقديم', 'Serving Ware', 'serving', 'صواني وأدوات تقديم', 'Trays and serving ware', 'utensils-crossed', 7),
('الإضاءة', 'Lighting', 'lighting', 'إضاءة مناسبات وكشافات', 'Event lighting and floodlights', 'lamp', 8),
('الديكور', 'Decor', 'decor', 'ستاند زهور وقطع ديكور', 'Flower stands and decor pieces', 'flower-2', 9),
('مستلزمات الحفلات', 'Party Supplies', 'party-supplies', 'إكسسوارات الحفلات والاحتفال', 'Party accessories and celebration pieces', 'sparkles', 10),
('معدات المناسبات', 'Event Equipment', 'equipment', 'جلسات خارجية ومعدات', 'Outdoor majlis and event equipment', 'tent', 11)
ON CONFLICT (slug) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  description_ar = EXCLUDED.description_ar,
  description_en = EXCLUDED.description_en,
  icon = EXCLUDED.icon,
  sort_order = EXCLUDED.sort_order;

INSERT INTO products (
  sku, name_ar, name_en, slug, description_ar, description_en, specs_ar, specs_en,
  product_category_id, event_category_id, accent, rental_enabled, purchase_enabled,
  rental_price, purchase_price, rental_price_unit, minimum_rental_quantity,
  stock_quantity, reserved_quantity, rented_quantity, rating, is_featured, is_popular, is_active
)
SELECT
  'CHAIR-ROYAL-01', 'كرسي ملكي فاخر', 'Royal Chair', 'royal-chair',
  'كرسي مناسبات مذهب بظهر مرتفع وتنجيد مخملي، يليق بطاولات الزفاف والاستقبالات الرسمية.',
  'Gilded high-back event chair with velvet upholstery, suited to weddings and formal receptions.',
  'ارتفاع 95 سم · تنجيد مخمل · هيكل معدني مذهب',
  'Height 95 cm · velvet upholstery · gilded metal frame',
  (SELECT id FROM product_categories WHERE slug = 'chairs'),
  (SELECT id FROM event_categories WHERE slug = 'weddings'),
  '#C9A227', true, true, 25, 350, 'day', 4, 100, 20, 40, 4.9, true, true, true
WHERE NOT EXISTS (SELECT 1 FROM products WHERE slug = 'royal-chair');

INSERT INTO products (
  sku, name_ar, name_en, slug, description_ar, description_en,
  product_category_id, event_category_id, accent, rental_enabled, purchase_enabled,
  rental_price, purchase_price, stock_quantity, is_featured, is_popular, is_active
)
SELECT * FROM (VALUES
  ('TABLE-ROUND-18', 'طاولة دائرية', 'Round Table', 'round-table', 'طاولة دائرية تتسع لثمانية ضيوف.', 'Round table seating eight guests.', 'tables', 'weddings', '#B8956B', true, true, 80, 900, 40, true, true, true),
  ('TABLE-BUFFET-02', 'طاولة بوفيه', 'Buffet Table', 'buffet-table', 'طاولة بوفيه طويلة لتقديم الضيافة.', 'Long buffet table for hospitality service.', 'tables', 'hospitality', '#C4A574', true, true, 90, 1100, 20, true, false, true),
  ('GLASS-SET-12', 'طقم كاسات فاخر', 'Luxury Glass Set', 'luxury-glass-set', 'طقم كاسات للضيافة الرسمية.', 'Glass set for formal hospitality.', 'glasses', 'formal', '#D4AF37', true, true, 40, 280, 50, true, true, true),
  ('HOSP-SA-01', 'طقم ضيافة سعودي', 'Saudi Hospitality Set', 'saudi-hospitality-set', 'طقم ضيافة عربي كامل للتقديم.', 'Complete Arabic hospitality serving set.', 'hospitality-sets', 'hospitality', '#8A6A32', true, true, 150, 1800, 15, true, true, true),
  ('LINEN-GOLD-01', 'مفرش طاولة فاخر', 'Luxury Tablecloth', 'luxury-tablecloth', 'مفرش ذهبي للمناسبات.', 'Gold tablecloth for events.', 'linens', 'weddings', '#C9A227', true, true, 35, 220, 80, false, true, true),
  ('LIGHT-WARM-04', 'إضاءة مناسبات', 'Event Lighting', 'event-lighting', 'إضاءة دافئة للممرات والطاولات.', 'Warm lighting for aisles and tables.', 'lighting', 'weddings', '#E8C547', true, true, 120, 950, 25, true, false, true),
  ('OUT-MAJLIS-01', 'جلسة خارجية', 'Outdoor Majlis', 'outdoor-majlis', 'جلسة أرضية خارجية فاخرة.', 'Premium outdoor floor seating.', 'equipment', 'outdoor', '#6B5344', true, false, 400, NULL, 8, true, true, true),
  ('DECOR-FLORAL-03', 'ستاند زهور', 'Flower Stand', 'flower-stand', 'ستاند زهور للممرات والمداخل.', 'Flower stand for aisles and entrances.', 'decor', 'weddings', '#C38D9E', false, true, NULL, 180, 30, true, true, true),
  ('SERVE-SET-08', 'طقم تقديم', 'Serving Set', 'serving-set', 'صواني وأدوات تقديم متكاملة.', 'Complete trays and serving ware.', 'serving', 'hospitality', '#B8956B', true, true, 55, 420, 35, false, false, true)
) AS v(sku, name_ar, name_en, slug, description_ar, description_en, pslug, eslug, accent, rental_enabled, purchase_enabled, rental_price, purchase_price, stock_quantity, is_featured, is_popular, is_active)
JOIN product_categories pc ON pc.slug = v.pslug
JOIN event_categories ec ON ec.slug = v.eslug
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = v.slug);

INSERT INTO pickup_slots (slot_date, start_time, end_time, max_orders, is_active)
SELECT '2026-08-20', '16:00', '17:00', 10, true
WHERE NOT EXISTS (SELECT 1 FROM pickup_slots WHERE slot_date = '2026-08-20' AND start_time = '16:00');
INSERT INTO pickup_slots (slot_date, start_time, end_time, max_orders, is_active)
SELECT '2026-08-21', '14:00', '15:00', 8, true
WHERE NOT EXISTS (SELECT 1 FROM pickup_slots WHERE slot_date = '2026-08-21' AND start_time = '14:00');

INSERT INTO testimonials (name, role, content_ar, content_en, rating, is_featured, sort_order) VALUES
('نورة العتيبي', 'منظّمة زفاف', 'استأجرت الكراسي الملكية وطاولات البوفيه لزفاف أختي. الاستلام كان في الموعد والتجهيز مرتّب.', 'I rented the royal chairs and buffet tables for my sister’s wedding. Pickup was on time.', 5, true, 1),
('فهد الشمري', 'صاحب مناسبة عائلية', 'طقم الضيافة السعودي رفع مستوى العزيمة. الطلب وصل جاهزاً.', 'The Saudi hospitality set elevated the gathering. The order was ready.', 5, true, 2),
('ريم الدوسري', 'منسّقة فعاليات', 'وضوح التأجير والشراء في السلة وفّر عليّ وقتاً كبيراً.', 'Seeing rental and purchase clearly in the cart saved me time.', 5, true, 3);

INSERT INTO faqs (question_ar, question_en, answer_ar, answer_en, sort_order) VALUES
('هل المضياف يوفّر توصيلاً للمنزل؟', 'Does Almudyaf offer home delivery?', 'الخدمة الأساسية هي الاستلام من الفرع. التوصيل المنزلي ليس المسار الأساسي حالياً.', 'Pickup from the branch is the primary service. Home delivery is not the primary workflow.', 1),
('كيف يعمل التأجير؟', 'How does rental work?', 'تختار المنتج ومدة التأجير والكمية، ثم تحدد موعد الاستلام وموعد الإرجاع. تُحجز الكمية لهذه الفترة.', 'Choose the product, rental dates, and quantity, then select pickup and return times. That quantity is reserved.', 2),
('هل يمكن الجمع بين التأجير والشراء في طلب واحد؟', 'Can I mix rental and purchase in one order?', 'نعم. السلة تدعم مستلزمات التأجير ومستلزمات الشراء معاً.', 'Yes. The cart supports rental and purchase items together.', 3),
('متى يصبح الطلب جاهزاً للاستلام؟', 'When is an order ready for pickup?', 'بعد تأكيد التوفر وتجهيز الكمية، يصلك إشعار بأن الطلب جاهز.', 'After availability is confirmed and the quantity is prepared, you are notified that the order is ready.', 4),
('ماذا لو تأخرت في إرجاع المنتجات المستأجرة؟', 'What if I return rented items late?', 'قد تُطبَّق رسوم تأخير بعد مراجعة الفريق، ولن تُخصم تلقائياً دون اتفاق.', 'A late fee may be applied after staff review and is never charged automatically.', 5),
('كيف أدفع؟', 'How do I pay?', 'يتم تأكيد الطلب من فريق المبيعات والدفع عند الاستلام.', 'Orders are confirmed by the sales team, with payment on pickup.', 6);

INSERT INTO site_settings (key, value) VALUES
('hero', '{"title_ar":"كل ما تحتاجه لمناسبتك في مكان واحد","title_en":"Everything your occasion needs, in one place","subtitle_ar":"استأجر أو اشترِ مستلزمات مناسبتك بسهولة، واختر موعد الاستلام ودع الباقي علينا.","subtitle_en":"Rent or buy your event supplies with ease, choose a pickup time, and leave the rest to us."}'::jsonb),
('contact', '{"phone":"+966544441752","email":"karam@almudiyaf.com","whatsapp":"966544441752","address_ar":"المدينة المنورة، المملكة العربية السعودية","address_en":"Medina, Saudi Arabia"}'::jsonb),
('pickup', '{"branch_ar":"فرع المدينة المنورة","branch_en":"Medina Branch","hours_ar":"يومياً من 10 صباحاً حتى 10 مساءً","hours_en":"Daily from 10 AM to 10 PM"}'::jsonb),
('vat', '{"rate":0.15}'::jsonb),
('rental', '{"deposit_rate":0.2}'::jsonb),
('seo', '{"title_ar":"المضياف | مستلزمات المناسبات والحفلات","title_en":"Almudyaf | Event and party supplies","description_ar":"استأجر واشترِ مستلزمات المناسبات والحفلات من المضيّاف بسهولة، واختر موعد الاستلام وتابع طلبك حتى يصبح جاهزاً.","description_en":"Rent and buy event and party supplies from Almudyaf, choose a pickup time, and track your order until it is ready."}'::jsonb)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
