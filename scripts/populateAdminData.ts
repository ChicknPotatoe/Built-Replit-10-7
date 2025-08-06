import { db } from "../server/db";
import { AdminAuthService } from "../server/adminAuth";
import { AnalyticsService } from "../server/analyticsService";
import { 
  adminAccounts, 
  featureFlags, 
  siteUsageLog, 
  adminTasks,
  usageAnalytics 
} from "@shared/schema";
import { eq } from "drizzle-orm";

async function populateAdminData() {
  console.log("🚀 Populating admin data...");

  try {
    // 1. Ensure super admin exists
    const existingAdmin = await db.select()
      .from(adminAccounts)
      .where(eq(adminAccounts.email, 'admin@buildinbyfor.com'))
      .limit(1);

    if (existingAdmin.length === 0) {
      const passwordHash = await AdminAuthService.hashPassword('Admin123!');
      
      const [superAdmin] = await db.insert(adminAccounts).values({
        email: 'admin@buildinbyfor.com',
        passwordHash,
        name: 'Super Admin',
        role: 'super_admin',
        isActive: true,
      }).returning();
      
      console.log('✅ Super admin created:', superAdmin.email);
    } else {
      console.log('✅ Super admin already exists');
    }

    // 2. Create sample feature flags
    const sampleFlags = [
      {
        key: 'maintenance_mode',
        name: 'Maintenance Mode',
        description: 'Enables maintenance mode for the site',
        enabled: false,
        configData: { message: 'Site is under maintenance. Please check back later.' }
      },
      {
        key: 'collaborative_projects',
        name: 'Collaborative Projects',
        description: 'Enables the collaborative project planning feature',
        enabled: true,
        configData: { maxCollaborators: 10, allowGuestAccess: false }
      },
      {
        key: 'marketplace_v2',
        name: 'Marketplace V2',
        description: 'Enables the new marketplace interface',
        enabled: true,
        configData: { showAdvancedFilters: true, enableRealTimeUpdates: true }
      },
      {
        key: 'ai_recommendations',
        name: 'AI Recommendations',
        description: 'Enables AI-powered builder and furniture recommendations',
        enabled: true,
        configData: { confidence_threshold: 0.7, max_suggestions: 5 }
      }
    ];

    for (const flag of sampleFlags) {
      const existing = await db.select()
        .from(featureFlags)
        .where(eq(featureFlags.key, flag.key))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(featureFlags).values({
          ...flag,
          createdBy: 1, // Super admin ID
        });
        console.log(`✅ Feature flag created: ${flag.key}`);
      } else {
        console.log(`✅ Feature flag exists: ${flag.key}`);
      }
    }

    // 3. Create sample site usage logs
    const sampleEvents = [
      'user_registered',
      'builder_registered', 
      'order_created',
      'order_completed',
      'marketplace_listing_created',
      'page_view',
      'user_login',
      'builder_application',
      'builder_verified'
    ];

    console.log('📊 Creating sample usage logs...');
    
    // Create logs for the past 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    for (let day = 0; day < 30; day++) {
      const logDate = new Date(thirtyDaysAgo);
      logDate.setDate(logDate.getDate() + day);
      
      // Create random events for each day
      for (const eventType of sampleEvents) {
        const eventCount = Math.floor(Math.random() * 10) + 1;
        
        for (let i = 0; i < eventCount; i++) {
          const eventTime = new Date(logDate);
          eventTime.setHours(Math.floor(Math.random() * 24));
          eventTime.setMinutes(Math.floor(Math.random() * 60));
          
          await db.insert(siteUsageLog).values({
            eventType,
            userId: `user_${Math.floor(Math.random() * 100)}`,
            builderId: eventType.includes('builder') ? Math.floor(Math.random() * 20) + 1 : null,
            orderId: eventType.includes('order') ? `order_${Math.floor(Math.random() * 50)}` : null,
            sessionId: `session_${Math.random().toString(36).substring(7)}`,
            metadata: {
              browser: ['Chrome', 'Firefox', 'Safari', 'Edge'][Math.floor(Math.random() * 4)],
              platform: ['desktop', 'mobile', 'tablet'][Math.floor(Math.random() * 3)],
              referrer: ['google', 'direct', 'social', 'email'][Math.floor(Math.random() * 4)],
            },
            ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
            userAgent: 'Mozilla/5.0 (Sample User Agent)',
            createdAt: eventTime,
          });
        }
      }
    }

    // 4. Create sample admin tasks
    const sampleTasks = [
      {
        taskType: 'builder_verification',
        title: 'Verify Builder Profile: Woodcraft Masters',
        description: 'Review and verify the Woodcraft Masters builder profile including credentials and portfolio',
        priority: 'high' as const,
        userId: 'user_123',
        builderId: 15,
      },
      {
        taskType: 'order_dispute',
        title: 'Order Dispute: Custom Dining Table',
        description: 'Customer reported quality issues with custom dining table order',
        priority: 'urgent' as const,
        orderId: 'order_456',
        userId: 'user_789',
        builderId: 8,
      },
      {
        taskType: 'policy_review',
        title: 'Review Terms of Service Updates',
        description: 'Legal team has requested review of new terms of service changes',
        priority: 'medium' as const,
      },
      {
        taskType: 'fraud_investigation',
        title: 'Investigate Suspicious Builder Application',
        description: 'Multiple red flags detected in builder application - requires manual review',
        priority: 'high' as const,
        builderId: 22,
      },
      {
        taskType: 'system_maintenance',
        title: 'Scheduled Database Maintenance',
        description: 'Weekly database optimization and backup verification',
        priority: 'low' as const,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      }
    ];

    for (const task of sampleTasks) {
      await db.insert(adminTasks).values({
        ...task,
        createdBy: 1, // Super admin
      });
    }

    console.log(`✅ Created ${sampleTasks.length} sample admin tasks`);

    // 5. Generate a few daily analytics records
    console.log('📈 Generating sample analytics...');
    
    for (let day = 0; day < 7; day++) {
      const analyticsDate = new Date();
      analyticsDate.setDate(analyticsDate.getDate() - day);
      
      await AnalyticsService.generateDailyAnalytics(analyticsDate);
    }

    console.log('✅ Generated 7 days of analytics data');

    console.log('🎉 Admin data population complete!');
    console.log('');
    console.log('Super Admin Credentials:');
    console.log('Email: admin@buildinbyfor.com');
    console.log('Password: Admin123!');
    console.log('');
    console.log('Access the admin panel at: /admin');

  } catch (error) {
    console.error('❌ Error populating admin data:', error);
    throw error;
  }
}

// Run the function immediately when script is executed
populateAdminData()
  .then(() => {
    console.log('Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  });

export { populateAdminData };