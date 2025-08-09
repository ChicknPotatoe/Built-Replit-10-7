import { z } from 'zod';

// Material pricing schema
export const materialPricingSchema = z.object({
  id: z.number(),
  materialName: z.string(),
  category: z.enum(['wood', 'hardware', 'finish', 'fabric', 'metal', 'glass', 'other']),
  unit: z.enum(['board_foot', 'square_foot', 'linear_foot', 'piece', 'gallon', 'pound']),
  pricePerUnit: z.number(),
  supplier: z.string().optional(),
  location: z.string(), // zip code or region
  lastUpdated: z.date(),
  quality: z.enum(['standard', 'premium', 'luxury'])
});

export const laborRateSchema = z.object({
  id: z.number(),
  zipCode: z.string(),
  region: z.string(),
  averageHourlyRate: z.number(),
  skillLevel: z.enum(['apprentice', 'journeyman', 'master']),
  specialty: z.string().optional(),
  lastUpdated: z.date()
});

export const deliveryRateSchema = z.object({
  id: z.number(),
  fromZip: z.string(),
  toZip: z.string(),
  distance: z.number(), // miles
  baseRate: z.number(),
  perMileRate: z.number(),
  fuelSurcharge: z.number().optional(),
  lastUpdated: z.date()
});

export const profitabilityInputSchema = z.object({
  projectName: z.string(),
  builderZip: z.string(),
  customerZip: z.string(),
  estimatedHours: z.number(),
  materials: z.array(z.object({
    materialName: z.string(),
    category: z.string(),
    quantity: z.number(),
    unit: z.string()
  })),
  complexity: z.enum(['simple', 'moderate', 'complex']),
  rushOrder: z.boolean().default(false),
  customDesign: z.boolean().default(false)
});

export const profitabilityResultSchema = z.object({
  totalRevenue: z.number(),
  costs: z.object({
    materials: z.number(),
    labor: z.number(),
    delivery: z.number(),
    overhead: z.number(),
    total: z.number()
  }),
  grossProfit: z.number(),
  profitMargin: z.number(),
  breakdown: z.object({
    materialBreakdown: z.array(z.object({
      material: z.string(),
      quantity: z.number(),
      unitPrice: z.number(),
      total: z.number(),
      source: z.enum(['database', 'predicted'])
    })),
    laborBreakdown: z.object({
      hourlyRate: z.number(),
      hours: z.number(),
      total: z.number(),
      source: z.enum(['database', 'predicted'])
    }),
    deliveryBreakdown: z.object({
      distance: z.number(),
      baseRate: z.number(),
      perMileRate: z.number(),
      total: z.number(),
      source: z.enum(['database', 'predicted'])
    })
  }),
  recommendations: z.array(z.string()),
  confidence: z.number() // 0-100%
});

export type MaterialPricing = z.infer<typeof materialPricingSchema>;
export type LaborRate = z.infer<typeof laborRateSchema>;
export type DeliveryRate = z.infer<typeof deliveryRateSchema>;
export type ProfitabilityInput = z.infer<typeof profitabilityInputSchema>;
export type ProfitabilityResult = z.infer<typeof profitabilityResultSchema>;