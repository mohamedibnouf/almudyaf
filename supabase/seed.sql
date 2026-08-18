-- Seed data for Almudyaf development

-- Event categories
INSERT INTO event_categories (name_ar, name_en, slug, description_ar, description_en, icon, sort_order) VALUES
('زواج', 'Wedding', 'wedding', 'دعوات زفاف فاخرة بتصاميم أنيقة', 'Premium wedding invitations with elegant designs', 'heart', 1),
('ملكة', 'Engagement', 'engagement', 'احتفل بخطوبتك بدعوة رقمية مميزة', 'Celebrate your engagement with a distinctive digital invitation', 'gem', 2),
('تخرج', 'Graduation', 'graduation', 'كرّم إنجازك بتخرج لا يُنسى', 'Honor your achievement with an unforgettable graduation', 'graduation-cap', 3),
('ميلاد', 'Birthday', 'birthday', 'احتفل بعيد ميلادك بطريقة عصرية', 'Celebrate your birthday in a modern way', 'cake', 4),
('مواليد', 'Newborn', 'newborn', 'رحّب بالمولود الجديد بأناقة', 'Welcome the newborn with elegance', 'baby', 5),
('مناسبات عائلية', 'Family Events', 'family', 'للتجمعات العائلية والاحتفالات الخاصة', 'For family gatherings and private celebrations', 'users', 6),
('مناسبات خاصة', 'Private Events', 'private', 'مناسباتك الخاصة بتصاميم حصرية', 'Your private events with exclusive designs', 'sparkles', 7),
('فعاليات الشركات', 'Corporate Events', 'corporate', 'دعوات احترافية للفعاليات المؤسسية', 'Professional invitations for corporate events', 'building-2', 8);

-- Invitation templates
INSERT INTO invitation_templates (name_ar, name_en, slug, category_id, preview_image, theme_config, is_featured, is_active)
SELECT
  'الفخامة الذهبية', 'Golden Luxury', 'golden-luxury',
  (SELECT id FROM event_categories WHERE slug = 'wedding' LIMIT 1),
  NULL,
  '{"background":"#F8F4EC","primaryColor":"#C9A227","secondaryColor":"#8A6A32","fontFamily":"Tajawal","borderStyle":"ornate","pattern":"geometric","layout":"classic"}'::jsonb,
  true, true
UNION ALL SELECT
  'أناقة الصحراء', 'Desert Elegance', 'desert-elegance',
  (SELECT id FROM event_categories WHERE slug = 'wedding' LIMIT 1),
  NULL,
  '{"background":"#F5F0E8","primaryColor":"#B8956B","secondaryColor":"#6B5344","fontFamily":"Tajawal","borderStyle":"minimal","pattern":"dunes","layout":"modern"}'::jsonb,
  true, true
UNION ALL SELECT
  'ليلة ساحرة', 'Enchanted Night', 'enchanted-night',
  (SELECT id FROM event_categories WHERE slug = 'engagement' LIMIT 1),
  NULL,
  '{"background":"#1A1816","primaryColor":"#D4AF37","secondaryColor":"#C9A227","fontFamily":"Tajawal","borderStyle":"elegant","pattern":"stars","layout":"dramatic"}'::jsonb,
  true, true
UNION ALL SELECT
  'بريق التخرج', 'Graduation Shine', 'graduation-shine',
  (SELECT id FROM event_categories WHERE slug = 'graduation' LIMIT 1),
  NULL,
  '{"background":"#FFFFFF","primaryColor":"#2D5016","secondaryColor":"#C9A227","fontFamily":"Tajawal","borderStyle":"academic","pattern":"none","layout":"clean"}'::jsonb,
  false, true
UNION ALL SELECT
  'فرحة الميلاد', 'Birthday Joy', 'birthday-joy',
  (SELECT id FROM event_categories WHERE slug = 'birthday' LIMIT 1),
  NULL,
  '{"background":"#FFF8F0","primaryColor":"#E8A87C","secondaryColor":"#C38D9E","fontFamily":"Tajawal","borderStyle":"playful","pattern":"confetti","layout":"festive"}'::jsonb,
  false, true
UNION ALL SELECT
  'ترحيب المولود', 'Newborn Welcome', 'newborn-welcome',
  (SELECT id FROM event_categories WHERE slug = 'newborn' LIMIT 1),
  NULL,
  '{"background":"#F0F8FF","primaryColor":"#87CEEB","secondaryColor":"#FFB6C1","fontFamily":"Tajawal","borderStyle":"soft","pattern":"clouds","layout":"gentle"}'::jsonb,
  false, true;

-- Testimonials
INSERT INTO testimonials (name, role, content_ar, content_en, rating, is_featured, sort_order) VALUES
('نورة العتيبي', 'عروس', 'تجربة رائعة! الدعوة الرقمية كانت أنيقة جداً ووصلت لجميع ضيوفي بسهولة. تأكيد الحضور كان سلساً للجميع.', 'Amazing experience! The digital invitation was very elegant and reached all my guests easily. RSVP was smooth for everyone.', 5, true, 1),
('فهد الشمري', 'منظم مناسبات', 'منصة المضياف وفرت عليّ وقتاً كبيراً في إدارة ضيوف حفلات الزواج. التصاميم فاخرة والواجهة سهلة الاستخدام.', 'Almudyaf saved me a lot of time managing wedding guests. The designs are luxurious and the interface is easy to use.', 5, true, 2),
('ريم الدوسري', 'خريجة', 'استخدمت المضياف لدعوة التخرج وكانت النتيجة مبهرة. أصدقائي أعجبوا بالتصميم والتفاعل السلس.', 'I used Almudyaf for my graduation invitation and the result was stunning. My friends loved the design and smooth interaction.', 5, true, 3),
('عبدالله القحطاني', 'صاحب مناسبة', 'خدمة ممتازة ودعم سريع. أنصح بها لكل من يريد دعوة رقمية احترافية.', 'Excellent service and fast support. I recommend it to anyone who wants a professional digital invitation.', 5, false, 4);

-- FAQs
INSERT INTO faqs (question_ar, question_en, answer_ar, answer_en, sort_order) VALUES
('ما هي منصة المضياف؟', 'What is Almudyaf platform?', 'المضياف هي منصة سعودية متخصصة في إنشاء وإدارة الدعوات الرقمية للمناسبات والاحتفالات، مع إمكانية تتبع تأكيد الحضور وإدارة قوائم الضيوف.', 'Almudyaf is a Saudi platform specialized in creating and managing digital invitations for events and celebrations, with RSVP tracking and guest list management.', 1),
('كيف أنشئ دعوتي الأولى؟', 'How do I create my first invitation?', 'سجّل حساباً مجانياً، اختر نوع المناسبة والتصميم المناسب، أضف تفاصيل الحدث، ثم انشر الدعوة وشارك الرابط مع ضيوفك.', 'Register a free account, choose your event type and design, add event details, then publish and share the link with your guests.', 2),
('هل يمكن للضيوف تأكيد الحضور عبر الجوال؟', 'Can guests RSVP via mobile?', 'نعم، الدعوة متوافقة تماماً مع الجوال. يمكن للضيوف فتح الرابط عبر الواتساب أو أي متصفح وتأكيد حضورهم بسهولة.', 'Yes, invitations are fully mobile-friendly. Guests can open the link via WhatsApp or any browser and confirm attendance easily.', 3),
('هل أستطيع تخصيص تصميم الدعوة؟', 'Can I customize the invitation design?', 'نعم، نوفر مجموعة من القوالب الفاخرة مع إمكانية تخصيص الألوان والصور والمحتوى لتناسب مناسبتك.', 'Yes, we offer a collection of premium templates with customization options for colors, images, and content.', 4),
('كيف أشارك الدعوة مع ضيوفي؟', 'How do I share the invitation with guests?', 'بعد نشر الدعوة، يمكنك نسخ الرابط أو مشاركته مباشرة عبر الواتساب. كما يمكنك إضافة الضيوف يدوياً ومتابعة حالة كل دعوة.', 'After publishing, copy the link or share via WhatsApp. You can also add guests manually and track each invitation status.', 5),
('هل المنصة مجانية؟', 'Is the platform free?', 'نوفر باقة أساسية مجانية للبدء. للميزات المتقدمة والتصاميم الحصرية، تتوفر باقات مدفوعة قريباً.', 'We offer a free starter plan. Advanced features and exclusive designs will be available in paid plans soon.', 6);

-- Site settings
INSERT INTO site_settings (key, value) VALUES
('hero', '{"title_ar":"لأن كل مناسبة تستحق أن تُروى بطريقة استثنائية","title_en":"Because every occasion deserves to be told exceptionally","subtitle_ar":"منصة سعودية رائدة لإنشاء وإدارة الدعوات الرقمية الفاخرة — من الزواج إلى التخرج وكل احتفال بينهما","subtitle_en":"A leading Saudi platform for creating and managing premium digital invitations — from weddings to graduations and every celebration in between","cta_primary_ar":"ابدأ دعوتك الآن","cta_primary_en":"Start Your Invitation","cta_secondary_ar":"استكشف التصاميم","cta_secondary_en":"Explore Designs"}'::jsonb),
('stats', '{"guests":"1000+","events":"500+","years":"10+","support":"24/7","guests_label_ar":"ضيف سعيد","guests_label_en":"Happy Guests","events_label_ar":"مناسبة ناجحة","events_label_en":"Successful Events","years_label_ar":"سنوات من الكرم","years_label_en":"Years of Hospitality","support_label_ar":"خدمة متميزة","support_label_en":"Premium Support"}'::jsonb),
('how_it_works', '{"steps":[{"number":1,"title_ar":"اختر المناسبة","title_en":"Choose Event","desc_ar":"حدد نوع مناسبتك من بين مجموعة واسعة من الفئات","desc_en":"Select your event type from a wide range of categories"},{"number":2,"title_ar":"صمّم دعوتك","title_en":"Design Invitation","desc_ar":"اختر قالباً فاخراً وخصّص التفاصيل والألوان","desc_en":"Pick a premium template and customize details and colors"},{"number":3,"title_ar":"أرسل الدعوة","title_en":"Send Invitation","desc_ar":"شارك الرابط عبر الواتساب أو أضف ضيوفك يدوياً","desc_en":"Share the link via WhatsApp or add guests manually"},{"number":4,"title_ar":"تابع الحضور","title_en":"Track Attendance","desc_ar":"راقب تأكيدات الحضور وإحصائيات ضيوفك لحظياً","desc_en":"Monitor RSVPs and guest statistics in real-time"}]}'::jsonb),
('features', '{"items":[{"icon":"mail","title_ar":"دعوات رقمية","title_en":"Digital Invitations","desc_ar":"تصاميم فاخرة تليق بمناسبتك","desc_en":"Premium designs worthy of your occasion"},{"icon":"users","title_ar":"إدارة الضيوف","title_en":"Guest Management","desc_ar":"قوائم ضيوف ذكية وسهلة الإدارة","desc_en":"Smart and easy guest list management"},{"icon":"check-circle","title_ar":"تأكيد الحضور","title_en":"RSVP Tracking","desc_ar":"متابعة فورية لتأكيدات الضيوف","desc_en":"Real-time guest confirmation tracking"},{"icon":"message-circle","title_ar":"مشاركة واتساب","title_en":"WhatsApp Sharing","desc_ar":"شارك دعوتك بنقرة واحدة","desc_en":"Share your invitation with one tap"},{"icon":"palette","title_ar":"تخصيص كامل","title_en":"Full Customization","desc_ar":"ألوان وصور وتفاصيل حسب رغبتك","desc_en":"Colors, images, and details your way"},{"icon":"bar-chart","title_ar":"إحصائيات الحضور","title_en":"Attendance Analytics","desc_ar":"تقارير واضحة عن حالة ضيوفك","desc_en":"Clear reports on your guest status"},{"icon":"layout","title_ar":"تصاميم متعددة","title_en":"Multiple Designs","desc_ar":"مكتبة قوالب فاخرة متجددة","desc_en":"A growing library of premium templates"},{"icon":"smartphone","title_ar":"متوافق مع الجوال","title_en":"Mobile Optimized","desc_ar":"تجربة مثالية على جميع الأجهزة","desc_en":"Perfect experience on all devices"}]}'::jsonb),
('cta', '{"title_ar":"ابدأ رحلة مناسبتك مع المضياف","title_en":"Start Your Event Journey with Almudyaf","subtitle_ar":"انضم إلى آلاف العملاء الذين اختاروا المضياف لجعل مناسباتهم لا تُنسى","subtitle_en":"Join thousands who chose Almudyaf to make their occasions unforgettable","button_ar":"أنشئ دعوتك مجاناً","button_en":"Create Your Invitation Free"}'::jsonb),
('contact', '{"phone":"+966544441752","email":"karam@almudiyaf.com","address_ar":"المدينة المنورة، المملكة العربية السعودية","address_en":"Medina, Saudi Arabia"}'::jsonb),
('social', '{"instagram":"","twitter":"","whatsapp":"966544441752","snapchat":""}'::jsonb),
('seo', '{"title_ar":"المضياف | منصة الدعوات الرقمية الفاخرة","title_en":"Almudyaf | Premium Digital Invitations Platform","description_ar":"منصة سعودية لإنشاء وإدارة الدعوات الرقمية للزواج والمناسبات مع تأكيد الحضور وإدارة الضيوف","description_en":"Saudi platform for creating and managing digital invitations for weddings and events with RSVP and guest management"}'::jsonb),
('footer', '{"about_ar":"المضياف — اسم مرادف للكرم والجود. نقدم تجربة ضيافة رقمية فريدة تجمع بين الأصالة السعودية والتقنية الحديثة.","about_en":"Almudyaf — synonymous with generosity and hospitality. We deliver a unique digital hospitality experience blending Saudi authenticity with modern technology."}'::jsonb);
