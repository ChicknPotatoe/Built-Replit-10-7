import { relations } from "drizzle-orm/relations";
import { orders, messages, users, orderUpdates, furnitureRatings, builders, portfolioItems, reviews, builderApplications, builderQueues, alternativeOptions, marketplaceInquiries, marketplaceMessages, marketplaceListings, marketplaceTransactions, designAnalyses, tradeoffAnalyses, builderIdVerification, builderPointsSummary, pointsTransactions, pointsRedemptions, pointsRewards, builderVestingAssignments, vestingSchedules, builderNotifications, adminAccounts, adminSessions, featureFlags, adminActivityLog } from "./schema";

export const messagesRelations = relations(messages, ({one}) => ({
	order: one(orders, {
		fields: [messages.orderId],
		references: [orders.id]
	}),
	user_senderId: one(users, {
		fields: [messages.senderId],
		references: [users.id],
		relationName: "messages_senderId_users_id"
	}),
	user_receiverId: one(users, {
		fields: [messages.receiverId],
		references: [users.id],
		relationName: "messages_receiverId_users_id"
	}),
}));

export const ordersRelations = relations(orders, ({one, many}) => ({
	messages: many(messages),
	orderUpdates: many(orderUpdates),
	user: one(users, {
		fields: [orders.buyerId],
		references: [users.id]
	}),
	builder: one(builders, {
		fields: [orders.builderId],
		references: [builders.id]
	}),
	reviews: many(reviews),
	builderQueues: many(builderQueues),
	alternativeOptions: many(alternativeOptions),
	designAnalyses: many(designAnalyses),
	tradeoffAnalyses: many(tradeoffAnalyses),
	marketplaceListings: many(marketplaceListings),
}));

export const usersRelations = relations(users, ({many}) => ({
	messages_senderId: many(messages, {
		relationName: "messages_senderId_users_id"
	}),
	messages_receiverId: many(messages, {
		relationName: "messages_receiverId_users_id"
	}),
	orderUpdates: many(orderUpdates),
	furnitureRatings: many(furnitureRatings),
	orders: many(orders),
	reviews: many(reviews),
	builderApplications_userId: many(builderApplications, {
		relationName: "builderApplications_userId_users_id"
	}),
	builderApplications_reviewedBy: many(builderApplications, {
		relationName: "builderApplications_reviewedBy_users_id"
	}),
	marketplaceMessages: many(marketplaceMessages),
	marketplaceTransactions_buyerId: many(marketplaceTransactions, {
		relationName: "marketplaceTransactions_buyerId_users_id"
	}),
	marketplaceTransactions_sellerId: many(marketplaceTransactions, {
		relationName: "marketplaceTransactions_sellerId_users_id"
	}),
	marketplaceListings: many(marketplaceListings),
	marketplaceInquiries_buyerId: many(marketplaceInquiries, {
		relationName: "marketplaceInquiries_buyerId_users_id"
	}),
	marketplaceInquiries_sellerId: many(marketplaceInquiries, {
		relationName: "marketplaceInquiries_sellerId_users_id"
	}),
	builders_userId: many(builders, {
		relationName: "builders_userId_users_id"
	}),
	builders_claimedBy: many(builders, {
		relationName: "builders_claimedBy_users_id"
	}),
}));

export const orderUpdatesRelations = relations(orderUpdates, ({one}) => ({
	order: one(orders, {
		fields: [orderUpdates.orderId],
		references: [orders.id]
	}),
	user: one(users, {
		fields: [orderUpdates.senderId],
		references: [users.id]
	}),
}));

export const furnitureRatingsRelations = relations(furnitureRatings, ({one}) => ({
	user: one(users, {
		fields: [furnitureRatings.userId],
		references: [users.id]
	}),
}));

export const buildersRelations = relations(builders, ({one, many}) => ({
	orders: many(orders),
	portfolioItems: many(portfolioItems),
	reviews: many(reviews),
	builderApplications: many(builderApplications),
	builderQueues: many(builderQueues),
	marketplaceListings: many(marketplaceListings),
	builderIdVerifications: many(builderIdVerification),
	builderPointsSummaries: many(builderPointsSummary),
	pointsTransactions: many(pointsTransactions),
	pointsRedemptions: many(pointsRedemptions),
	builderVestingAssignments: many(builderVestingAssignments),
	builderNotifications: many(builderNotifications),
	user_userId: one(users, {
		fields: [builders.userId],
		references: [users.id],
		relationName: "builders_userId_users_id"
	}),
	user_claimedBy: one(users, {
		fields: [builders.claimedBy],
		references: [users.id],
		relationName: "builders_claimedBy_users_id"
	}),
}));

export const portfolioItemsRelations = relations(portfolioItems, ({one}) => ({
	builder: one(builders, {
		fields: [portfolioItems.builderId],
		references: [builders.id]
	}),
}));

export const reviewsRelations = relations(reviews, ({one}) => ({
	order: one(orders, {
		fields: [reviews.orderId],
		references: [orders.id]
	}),
	builder: one(builders, {
		fields: [reviews.builderId],
		references: [builders.id]
	}),
	user: one(users, {
		fields: [reviews.buyerId],
		references: [users.id]
	}),
}));

export const builderApplicationsRelations = relations(builderApplications, ({one}) => ({
	user_userId: one(users, {
		fields: [builderApplications.userId],
		references: [users.id],
		relationName: "builderApplications_userId_users_id"
	}),
	builder: one(builders, {
		fields: [builderApplications.builderId],
		references: [builders.id]
	}),
	user_reviewedBy: one(users, {
		fields: [builderApplications.reviewedBy],
		references: [users.id],
		relationName: "builderApplications_reviewedBy_users_id"
	}),
}));

export const builderQueuesRelations = relations(builderQueues, ({one}) => ({
	builder: one(builders, {
		fields: [builderQueues.builderId],
		references: [builders.id]
	}),
	order: one(orders, {
		fields: [builderQueues.orderId],
		references: [orders.id]
	}),
}));

export const alternativeOptionsRelations = relations(alternativeOptions, ({one}) => ({
	order: one(orders, {
		fields: [alternativeOptions.orderId],
		references: [orders.id]
	}),
}));

export const marketplaceMessagesRelations = relations(marketplaceMessages, ({one}) => ({
	marketplaceInquiry: one(marketplaceInquiries, {
		fields: [marketplaceMessages.inquiryId],
		references: [marketplaceInquiries.id]
	}),
	user: one(users, {
		fields: [marketplaceMessages.senderId],
		references: [users.id]
	}),
}));

export const marketplaceInquiriesRelations = relations(marketplaceInquiries, ({one, many}) => ({
	marketplaceMessages: many(marketplaceMessages),
	marketplaceTransactions: many(marketplaceTransactions),
	marketplaceListing: one(marketplaceListings, {
		fields: [marketplaceInquiries.listingId],
		references: [marketplaceListings.id]
	}),
	user_buyerId: one(users, {
		fields: [marketplaceInquiries.buyerId],
		references: [users.id],
		relationName: "marketplaceInquiries_buyerId_users_id"
	}),
	user_sellerId: one(users, {
		fields: [marketplaceInquiries.sellerId],
		references: [users.id],
		relationName: "marketplaceInquiries_sellerId_users_id"
	}),
}));

export const marketplaceTransactionsRelations = relations(marketplaceTransactions, ({one}) => ({
	marketplaceListing: one(marketplaceListings, {
		fields: [marketplaceTransactions.listingId],
		references: [marketplaceListings.id]
	}),
	marketplaceInquiry: one(marketplaceInquiries, {
		fields: [marketplaceTransactions.inquiryId],
		references: [marketplaceInquiries.id]
	}),
	user_buyerId: one(users, {
		fields: [marketplaceTransactions.buyerId],
		references: [users.id],
		relationName: "marketplaceTransactions_buyerId_users_id"
	}),
	user_sellerId: one(users, {
		fields: [marketplaceTransactions.sellerId],
		references: [users.id],
		relationName: "marketplaceTransactions_sellerId_users_id"
	}),
}));

export const marketplaceListingsRelations = relations(marketplaceListings, ({one, many}) => ({
	marketplaceTransactions: many(marketplaceTransactions),
	user: one(users, {
		fields: [marketplaceListings.sellerId],
		references: [users.id]
	}),
	builder: one(builders, {
		fields: [marketplaceListings.builderId],
		references: [builders.id]
	}),
	order: one(orders, {
		fields: [marketplaceListings.orderId],
		references: [orders.id]
	}),
	marketplaceInquiries: many(marketplaceInquiries),
}));

export const designAnalysesRelations = relations(designAnalyses, ({one}) => ({
	order: one(orders, {
		fields: [designAnalyses.orderId],
		references: [orders.id]
	}),
}));

export const tradeoffAnalysesRelations = relations(tradeoffAnalyses, ({one}) => ({
	order: one(orders, {
		fields: [tradeoffAnalyses.orderId],
		references: [orders.id]
	}),
}));

export const builderIdVerificationRelations = relations(builderIdVerification, ({one}) => ({
	builder: one(builders, {
		fields: [builderIdVerification.builderId],
		references: [builders.id]
	}),
}));

export const builderPointsSummaryRelations = relations(builderPointsSummary, ({one}) => ({
	builder: one(builders, {
		fields: [builderPointsSummary.builderId],
		references: [builders.id]
	}),
}));

export const pointsTransactionsRelations = relations(pointsTransactions, ({one}) => ({
	builder: one(builders, {
		fields: [pointsTransactions.builderId],
		references: [builders.id]
	}),
}));

export const pointsRedemptionsRelations = relations(pointsRedemptions, ({one}) => ({
	builder: one(builders, {
		fields: [pointsRedemptions.builderId],
		references: [builders.id]
	}),
	pointsReward: one(pointsRewards, {
		fields: [pointsRedemptions.rewardId],
		references: [pointsRewards.id]
	}),
}));

export const pointsRewardsRelations = relations(pointsRewards, ({many}) => ({
	pointsRedemptions: many(pointsRedemptions),
}));

export const builderVestingAssignmentsRelations = relations(builderVestingAssignments, ({one}) => ({
	builder: one(builders, {
		fields: [builderVestingAssignments.builderId],
		references: [builders.id]
	}),
	vestingSchedule: one(vestingSchedules, {
		fields: [builderVestingAssignments.vestingScheduleId],
		references: [vestingSchedules.id]
	}),
}));

export const vestingSchedulesRelations = relations(vestingSchedules, ({many}) => ({
	builderVestingAssignments: many(builderVestingAssignments),
}));

export const builderNotificationsRelations = relations(builderNotifications, ({one}) => ({
	builder: one(builders, {
		fields: [builderNotifications.builderId],
		references: [builders.id]
	}),
}));

export const adminAccountsRelations = relations(adminAccounts, ({one, many}) => ({
	adminAccount: one(adminAccounts, {
		fields: [adminAccounts.createdBy],
		references: [adminAccounts.id],
		relationName: "adminAccounts_createdBy_adminAccounts_id"
	}),
	adminAccounts: many(adminAccounts, {
		relationName: "adminAccounts_createdBy_adminAccounts_id"
	}),
	adminSessions: many(adminSessions),
	featureFlags_createdBy: many(featureFlags, {
		relationName: "featureFlags_createdBy_adminAccounts_id"
	}),
	featureFlags_updatedBy: many(featureFlags, {
		relationName: "featureFlags_updatedBy_adminAccounts_id"
	}),
	adminActivityLogs: many(adminActivityLog),
}));

export const adminSessionsRelations = relations(adminSessions, ({one}) => ({
	adminAccount: one(adminAccounts, {
		fields: [adminSessions.adminId],
		references: [adminAccounts.id]
	}),
}));

export const featureFlagsRelations = relations(featureFlags, ({one}) => ({
	adminAccount_createdBy: one(adminAccounts, {
		fields: [featureFlags.createdBy],
		references: [adminAccounts.id],
		relationName: "featureFlags_createdBy_adminAccounts_id"
	}),
	adminAccount_updatedBy: one(adminAccounts, {
		fields: [featureFlags.updatedBy],
		references: [adminAccounts.id],
		relationName: "featureFlags_updatedBy_adminAccounts_id"
	}),
}));

export const adminActivityLogRelations = relations(adminActivityLog, ({one}) => ({
	adminAccount: one(adminAccounts, {
		fields: [adminActivityLog.adminId],
		references: [adminAccounts.id]
	}),
}));