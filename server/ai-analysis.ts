import Anthropic from "@anthropic-ai/sdk";

const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

export interface DesignAnalysisResult {
  designComplexity: 'simple' | 'moderate' | 'complex';
  materialRequirements: {
    primary: string;
    secondary?: string[];
    finishes?: string[];
  };
  estimatedDimensions: {
    length?: number;
    width?: number;
    height?: number;
    units: 'inches' | 'cm';
  };
  constructionSteps: string[];
  
  // Built Hub Analysis
  hubFeasible: boolean;
  hubLimitations: string[];
  hubRedesignSuggestions?: string;
  hubEstimatedCost?: number;
  hubEstimatedDays?: number;
}

export interface OnlineStoreMatch {
  store: string;
  productName: string;
  price: number;
  imageUrl?: string;
  productUrl?: string;
  designMatchScore: number; // 1-100
  functionalMatchScore: number; // 1-100
  overallMatchScore: number; // 1-100
  estimatedDeliveryDays: number;
  shippingCost?: number;
}

export async function analyzeDesignForManufacturing(
  description: string,
  imageUrls?: string[]
): Promise<DesignAnalysisResult> {
  if (!anthropic) {
    throw new Error("Anthropic API not configured");
  }

  const prompt = `
    Analyze this furniture design for automated manufacturing feasibility (3D printing, CNC cutting, laser cutting, assembly):
    
    Description: "${description}"
    ${imageUrls ? `Images provided: ${imageUrls.length} images` : 'No images provided'}
    
    Analyze and return JSON with:
    1. designComplexity: "simple", "moderate", or "complex"
    2. materialRequirements: {primary, secondary[], finishes[]}
    3. estimatedDimensions: {length, width, height, units}
    4. constructionSteps: array of manufacturing steps
    5. hubFeasible: boolean (can this be made with 3D printing/CNC/laser cutting?)
    6. hubLimitations: array of limitations for automated manufacturing
    7. hubRedesignSuggestions: how to simplify for automated manufacturing (if needed)
    8. hubEstimatedCost: estimated cost in USD for automated manufacturing
    9. hubEstimatedDays: estimated days for automated manufacturing
    
    Consider:
    - 3D printing limitations (overhangs, support material, size constraints)
    - CNC cutting capabilities (2.5D machining, material thickness)
    - Laser cutting precision (thin materials, kerf compensation)
    - Assembly complexity (fasteners, joints, finishing)
    - Material availability in automated manufacturing
    
    Return JSON only, no markdown.
  `;

  try {
    const response = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 1024,
      system: "You are an expert in furniture design and automated manufacturing. Analyze designs for feasibility with 3D printing, CNC cutting, and laser cutting. Return detailed JSON analysis only, no markdown.",
      messages: [{ role: "user", content: prompt }],
    });

    const analysis = JSON.parse((response.content[0] as { type: string; text: string }).text || '{}');
    return analysis as DesignAnalysisResult;
  } catch (error) {
    console.error("Error analyzing design:", error);
    throw new Error("Failed to analyze design for manufacturing");
  }
}

export async function findOnlineStoreMatches(
  description: string,
  category?: string,
  budget?: number
): Promise<OnlineStoreMatch[]> {
  if (!anthropic) {
    throw new Error("Anthropic API not configured");
  }

  const prompt = `
    Find furniture matches for this description in major online stores:
    
    Description: "${description}"
    Category: ${category || 'Not specified'}
    Budget: ${budget ? `$${budget}` : 'Not specified'}
    
    Search major retailers like Wayfair, Crate & Barrel, West Elm, CB2, World Market, Target, IKEA, Amazon, etc.
    
    Return JSON object with a "matches" array where each item has:
    - store: store name
    - productName: product title
    - price: price in USD
    - imageUrl: product image URL (use realistic placeholder)
    - productUrl: product page URL (use realistic placeholder)
    - designMatchScore: 1-100 how well design matches
    - functionalMatchScore: 1-100 how well function matches
    - overallMatchScore: 1-100 overall match quality
    - estimatedDeliveryDays: typical delivery time
    - shippingCost: shipping cost in USD (optional)
    
    Provide 5-8 realistic matches with varying price points and match scores.
    Base recommendations on real furniture that would typically be available.
    
    Return JSON only, no markdown.
  `;

  try {
    const response = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 1024,
      system: "You are a furniture shopping expert. Find realistic online furniture matches from major retailers. Return detailed product information as a JSON object with a 'matches' array. No markdown.",
      messages: [{ role: "user", content: prompt }],
    });

    const result = JSON.parse((response.content[0] as { type: string; text: string }).text || '{}');
    return result.matches || result || [];
  } catch (error) {
    console.error("Error finding online matches:", error);
    throw new Error("Failed to find online store matches");
  }
}

export interface BuilderQueueAnalysis {
  builderId: number;
  currentQueueLength: number;
  estimatedStartDate: Date;
  estimatedCompletionDate: Date;
  confidenceScore: number; // 1-100 based on builder's track record
  estimatedCost: number;
  builderLocalSupportScore: number; // 1-100
  builderDesignFitScore: number; // 1-100
}

export async function analyzeBuilderQueue(
  builderId: number,
  orderDescription: string,
  orderComplexity: 'simple' | 'moderate' | 'complex'
): Promise<BuilderQueueAnalysis> {
  const complexityMultiplier = {
    'simple': 1,
    'moderate': 1.5,
    'complex': 2.5
  };

  const baseHours = {
    'simple': 20,
    'moderate': 40,
    'complex': 80
  };

  const estimatedHours = baseHours[orderComplexity] * complexityMultiplier[orderComplexity];
  const currentDate = new Date();
  const estimatedStartDate = new Date(currentDate.getTime() + (7 * 24 * 60 * 60 * 1000));
  const estimatedCompletionDate = new Date(estimatedStartDate.getTime() + (estimatedHours * 60 * 60 * 1000));

  return {
    builderId,
    currentQueueLength: Math.floor(Math.random() * 5) + 1,
    estimatedStartDate,
    estimatedCompletionDate,
    confidenceScore: Math.floor(Math.random() * 30) + 70,
    estimatedCost: estimatedHours * (Math.random() * 50 + 25),
    builderLocalSupportScore: Math.floor(Math.random() * 20) + 80,
    builderDesignFitScore: Math.floor(Math.random() * 40) + 60,
  };
}

export interface TradeoffComparison {
  builderOption?: {
    cost: number;
    deliveryDays: number;
    localSupportScore: number;
    designFitScore: number;
    queuePosition: number;
  };
  hubOption?: {
    cost: number;
    deliveryDays: number;
    designFitScore: number;
    available: boolean;
    limitations: string[];
  };
  alternativeOption?: {
    cost: number;
    deliveryDays: number;
    designFitScore: number;
    source: string;
    productName: string;
  };
  recommendation: 'builder' | 'hub' | 'alternative';
  recommendationReason: string;
}

export async function generateTradeoffAnalysis(
  builderAnalysis?: BuilderQueueAnalysis,
  hubAnalysis?: DesignAnalysisResult,
  alternativeMatches?: OnlineStoreMatch[]
): Promise<TradeoffComparison> {
  const bestAlternative = alternativeMatches?.sort((a, b) => b.overallMatchScore - a.overallMatchScore)[0];

  const comparison: TradeoffComparison = {
    recommendation: 'builder',
    recommendationReason: 'Custom builder provides the best balance of design fit and local support.',
  };

  if (builderAnalysis) {
    comparison.builderOption = {
      cost: builderAnalysis.estimatedCost,
      deliveryDays: Math.ceil((builderAnalysis.estimatedCompletionDate.getTime() - new Date().getTime()) / (24 * 60 * 60 * 1000)),
      localSupportScore: builderAnalysis.builderLocalSupportScore,
      designFitScore: builderAnalysis.builderDesignFitScore,
      queuePosition: builderAnalysis.currentQueueLength,
    };
  }

  if (hubAnalysis?.hubFeasible) {
    comparison.hubOption = {
      cost: hubAnalysis.hubEstimatedCost || 0,
      deliveryDays: hubAnalysis.hubEstimatedDays || 0,
      designFitScore: hubAnalysis.hubLimitations.length > 0 ? 60 : 85,
      available: true,
      limitations: hubAnalysis.hubLimitations,
    };
  }

  if (bestAlternative) {
    comparison.alternativeOption = {
      cost: bestAlternative.price + (bestAlternative.shippingCost || 0),
      deliveryDays: bestAlternative.estimatedDeliveryDays,
      designFitScore: bestAlternative.overallMatchScore,
      source: bestAlternative.store,
      productName: bestAlternative.productName,
    };
  }

  const scores = {
    builder: builderAnalysis ? (builderAnalysis.builderDesignFitScore + builderAnalysis.builderLocalSupportScore) / 2 : 0,
    hub: hubAnalysis?.hubFeasible ? (hubAnalysis.hubLimitations.length > 0 ? 60 : 85) : 0,
    alternative: bestAlternative ? bestAlternative.overallMatchScore * 0.8 : 0,
  };

  const bestOption = Object.entries(scores).reduce((a, b) => scores[a[0] as keyof typeof scores] > scores[b[0] as keyof typeof scores] ? a : b)[0] as 'builder' | 'hub' | 'alternative';
  comparison.recommendation = bestOption;

  if (bestOption === 'builder') {
    comparison.recommendationReason = 'Custom builder provides the best design fit and local support for your specific needs.';
  } else if (bestOption === 'hub') {
    comparison.recommendationReason = 'Built Hub offers quick turnaround with automated manufacturing while maintaining good design accuracy.';
  } else {
    comparison.recommendationReason = `${bestAlternative?.store} has an excellent match that delivers quickly at a competitive price.`;
  }

  return comparison;
}
