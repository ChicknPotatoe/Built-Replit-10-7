-- Test Data for Built In By For Platform
-- This creates a complete test environment with buyers, builders, orders, and marketplace listings

-- First, let's create a test builder user (you can log in as this user)
-- User ID: test-builder-001
INSERT INTO users (id, email, "firstName", "lastName", "profileImageUrl", "createdAt", "updatedAt") 
VALUES (
  'test-builder-001',
  'builder@test.com',
  'Sarah',
  'Henderson',
  'https://images.unsplash.com/photo-1494790108755-2616b612b5c5?w=400',
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  "firstName" = EXCLUDED."firstName",
  "lastName" = EXCLUDED."lastName",
  "profileImageUrl" = EXCLUDED."profileImageUrl",
  "updatedAt" = NOW();

-- Create builder profile for the test builder
INSERT INTO builders (
  "userId", "businessName", "firstName", "lastName", "email", "phone", 
  "address", "city", "state", "zipCode", "specialties", "yearsExperience",
  "description", "website", "instagram", "portfolioImages", "verified",
  "rating", "reviewCount", "founded", "maturity", "claimed", "createdAt", "updatedAt"
) VALUES (
  'test-builder-001',
  'Henderson Handcrafted Furniture',
  'Sarah',
  'Henderson',
  'builder@test.com',
  '555-0123',
  '123 Craftsman Lane',
  'Austin',
  'Texas',
  '78701',
  ARRAY['Tables', 'Cabinets', 'Custom Built-ins'],
  12,
  'Specializing in modern farmhouse and contemporary furniture with a focus on sustainable hardwoods. Every piece is custom-designed and built to last generations.',
  'https://hendersoncrafted.com',
  '@hendersoncrafted',
  ARRAY[
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800',
    'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800'
  ],
  true,
  4.8,
  23,
  2012,
  'established',
  true,
  NOW(),
  NOW()
) ON CONFLICT ("userId") DO UPDATE SET
  "businessName" = EXCLUDED."businessName",
  "firstName" = EXCLUDED."firstName",
  "lastName" = EXCLUDED."lastName",
  "email" = EXCLUDED.email,
  "phone" = EXCLUDED.phone,
  "updated_at" = NOW();

-- Create some test buyer users
INSERT INTO users (id, email, "firstName", "lastName", "profileImageUrl", "createdAt", "updatedAt") 
VALUES 
  (
    'test-buyer-001',
    'john@test.com',
    'John',
    'Smith',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
    NOW(),
    NOW()
  ),
  (
    'test-buyer-002',
    'emma@test.com',
    'Emma',
    'Johnson',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
    NOW(),
    NOW()
  )
ON CONFLICT (id) DO NOTHING;

-- Create test orders in various stages
INSERT INTO orders (
  "customerId", "builderId", "title", "description", "category", 
  "zipCode", "budget", "timeline", "status", "finalPrice", 
  "estimatedCompletion", "actualCompletion", "createdAt", "updatedAt"
) VALUES
  -- Completed order for marketplace testing
  (
    'test-buyer-001',
    'test-builder-001',
    'Live Edge Walnut Dining Table',
    'Custom 8-foot live edge walnut dining table with hairpin legs. Seats 6-8 people comfortably.',
    'Tables',
    '78701',
    '2500-3500',
    '6-8 weeks',
    'completed',
    '2850.00',
    '2024-11-15',
    '2024-11-12',
    '2024-09-20 10:00:00',
    '2024-11-12 16:30:00'
  ),
  -- Another completed order
  (
    'test-buyer-001', 
    'test-builder-001',
    'Custom Kitchen Island',
    'Large kitchen island with butcher block top, storage drawers, and wine rack.',
    'Cabinets',
    '78701',
    '1800-2200',
    '4-6 weeks',
    'completed',
    '1950.00',
    '2024-12-20',
    '2024-12-18',
    '2024-10-15 09:30:00',
    '2024-12-18 14:00:00'
  ),
  -- In progress order
  (
    'test-buyer-002',
    'test-builder-001', 
    'Built-in Entertainment Center',
    'Custom built-in entertainment center with adjustable shelving and cable management.',
    'Storage',
    '78704',
    '3000-4000',
    '8-10 weeks',
    'in_progress',
    '3200.00',
    '2025-02-28',
    NULL,
    '2024-12-01 11:15:00',
    '2025-01-15 09:20:00'
  ),
  -- Pending order
  (
    'test-buyer-002',
    'test-builder-001',
    'Reclaimed Wood Coffee Table', 
    'Coffee table made from reclaimed barn wood with industrial pipe legs.',
    'Tables',
    '78704',
    '800-1200',
    '3-4 weeks',
    'pending',
    '975.00',
    '2025-02-15',
    NULL,
    '2025-01-10 14:45:00',
    '2025-01-10 14:45:00'
  )
ON CONFLICT DO NOTHING;

-- Add some order updates for the in-progress order
INSERT INTO "orderUpdates" (
  "orderId", "updateType", "title", "description", "imageUrls", "createdAt"
) 
SELECT 
  o.id,
  'progress',
  'Wood Selection Complete',
  'Selected beautiful black walnut slabs for your entertainment center. The grain pattern is exceptional!',
  ARRAY['https://images.unsplash.com/photo-1541558869434-2840d308329a?w=800'],
  '2024-12-15 10:30:00'
FROM orders o 
WHERE o."customerId" = 'test-buyer-002' AND o.title = 'Built-in Entertainment Center'
ON CONFLICT DO NOTHING;

INSERT INTO "orderUpdates" (
  "orderId", "updateType", "title", "description", "imageUrls", "createdAt"
) 
SELECT 
  o.id,
  'progress',
  'Construction Started',
  'Started building the frame. All joints are cut and ready for assembly.',
  ARRAY['https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800'],
  '2025-01-05 15:20:00'
FROM orders o 
WHERE o."customerId" = 'test-buyer-002' AND o.title = 'Built-in Entertainment Center'
ON CONFLICT DO NOTHING;

-- Create portfolio items for the builder
INSERT INTO "portfolioItems" (
  "builderId", "title", "description", "category", "imageUrls", "featured", "createdAt"
) VALUES
  (
    'test-builder-001',
    'Modern Farmhouse Dining Set',
    'Complete dining set with table and six chairs in white oak with dark walnut accents.',
    'Tables',
    ARRAY[
      'https://images.unsplash.com/photo-1549497538-303791108f95?w=800',
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'
    ],
    true,
    '2024-08-15 12:00:00'
  ),
  (
    'test-builder-001',
    'Built-in Bookshelf Wall',
    'Floor to ceiling built-in bookshelves with integrated lighting and ladder.',
    'Storage', 
    ARRAY[
      'https://images.unsplash.com/photo-1481277542470-605612bd2d61?w=800',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800'
    ],
    true,
    '2024-07-20 14:30:00'
  )
ON CONFLICT DO NOTHING;

-- Create marketplace listings from completed orders
INSERT INTO "marketplaceListings" (
  "sellerId", "originalOrderId", "title", "description", "category",
  "askingPrice", "originalPrice", "condition", "zipCode", 
  "deliveryOptions", "imageUrls", "status", "createdAt"
) 
SELECT 
  o."customerId",
  o.id,
  o.title,
  o.description || ' This beautiful piece was custom built and is in excellent condition. Moving and need to sell quickly.',
  o.category,
  (o."finalPrice"::numeric * 0.75)::text, -- 75% of original price
  o."finalPrice",
  'excellent',
  o."zipCode",
  ARRAY['pickup', 'delivery'],
  ARRAY[
    'https://images.unsplash.com/photo-1549497538-303791108f95?w=800',
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'
  ],
  'active',
  NOW() - INTERVAL '5 days'
FROM orders o 
WHERE o.status = 'completed' AND o."customerId" = 'test-buyer-001'
ON CONFLICT DO NOTHING;

-- Add some additional marketplace listings (builder creating pieces to sell)
INSERT INTO "marketplaceListings" (
  "sellerId", "title", "description", "category", "askingPrice", 
  "originalPrice", "condition", "zipCode", "deliveryOptions", 
  "imageUrls", "status", "createdAt"
) VALUES
  (
    'test-builder-001',
    'Handcrafted Walnut End Table',
    'Beautiful solid walnut end table with live edge and hairpin legs. Perfect for modern or rustic decor.',
    'Tables',
    '450',
    '650',
    'excellent', 
    '78701',
    ARRAY['pickup', 'delivery'],
    ARRAY['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800'],
    'active',
    NOW() - INTERVAL '2 days'
  ),
  (
    'test-builder-001',
    'Industrial Pipe Shelving Unit',
    'Custom 5-shelf industrial pipe and reclaimed wood shelving unit. Great for office or living room.',
    'Storage',
    '325',
    '475',
    'excellent',
    '78701', 
    ARRAY['pickup'],
    ARRAY['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800'],
    'active',
    NOW() - INTERVAL '1 day'
  )
ON CONFLICT DO NOTHING;

-- Create some test messages between buyer and builder
INSERT INTO messages (
  "orderId", "senderId", "recipientId", "content", "createdAt"
)
SELECT 
  o.id,
  'test-builder-001',
  'test-buyer-002',
  'Hi! I wanted to give you an update on your entertainment center. I''ve selected some beautiful black walnut for the project. The grain is absolutely stunning. I''ll send photos tomorrow once I start milling the boards.',
  '2024-12-14 16:45:00'
FROM orders o 
WHERE o."customerId" = 'test-buyer-002' AND o.title = 'Built-in Entertainment Center'
ON CONFLICT DO NOTHING;

INSERT INTO messages (
  "orderId", "senderId", "recipientId", "content", "createdAt"
)
SELECT 
  o.id,
  'test-buyer-002', 
  'test-builder-001',
  'That sounds amazing! I can''t wait to see the progress photos. Thank you for keeping me updated.',
  '2024-12-14 18:20:00'
FROM orders o 
WHERE o."customerId" = 'test-buyer-002' AND o.title = 'Built-in Entertainment Center'
ON CONFLICT DO NOTHING;

-- Create some marketplace inquiries
INSERT INTO "marketplaceInquiries" (
  "listingId", "buyerId", "sellerId", "message", "status", "createdAt"
)
SELECT 
  ml.id,
  'test-buyer-002',
  ml."sellerId", 
  'Hi! I''m interested in this walnut end table. Is it still available? Could I come see it this weekend?',
  'pending',
  NOW() - INTERVAL '6 hours'
FROM "marketplaceListings" ml 
WHERE ml.title = 'Handcrafted Walnut End Table'
ON CONFLICT DO NOTHING;

-- Add some reviews
INSERT INTO reviews (
  "orderId", "customerId", "builderId", "rating", "comment", "createdAt"
)
SELECT 
  o.id,
  o."customerId",
  o."builderId",
  5,
  'Sarah did an absolutely incredible job on our dining table. The quality is outstanding and the live edge is gorgeous. Communication was excellent throughout the process and she delivered exactly on time. Highly recommend!',
  '2024-11-15 19:30:00'
FROM orders o 
WHERE o."customerId" = 'test-buyer-001' AND o.title = 'Live Edge Walnut Dining Table'
ON CONFLICT DO NOTHING;

INSERT INTO reviews (
  "orderId", "customerId", "builderId", "rating", "comment", "createdAt"
)
SELECT 
  o.id,
  o."customerId",
  o."builderId",
  5,
  'The kitchen island exceeded our expectations! Sarah''s attention to detail is remarkable. The butcher block top is beautiful and the storage solutions are perfect for our needs.',
  '2024-12-20 20:15:00'
FROM orders o 
WHERE o."customerId" = 'test-buyer-001' AND o.title = 'Custom Kitchen Island'
ON CONFLICT DO NOTHING;