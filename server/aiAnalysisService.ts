import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export class AiAnalysisService {
  static async analyzeFurnitureImage(imageBuffer: Buffer) {
    if (!openai) {
      throw new Error('OpenAI service not available');
    }

    const base64Image = imageBuffer.toString('base64');

    const openaiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this furniture image and provide a detailed JSON response with:
                - description: A detailed description of the furniture piece
                - categories: Array of furniture categories (e.g., ["chair", "dining", "modern"])
                - materials: Array of detected materials (e.g., ["wood", "metal", "fabric"])
                - complexity: Simple, Moderate, or Complex
                - style: The furniture style (e.g., "Modern", "Rustic", "Traditional")
                - keywords: Array of search keywords for matching similar pieces

                Return only valid JSON with no other text.`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_tokens: 500,
      response_format: { type: "json_object" }
    });

    return JSON.parse(openaiResponse.choices[0].message.content || '{}');
  }

  static calculateBuilderMatch(builder: any, analysisData: any) {
    let matchScore = 0;
    const targetCategories = (analysisData.categories || []).map((cat: string) => cat.toLowerCase());
    const targetStyle = analysisData.style?.toLowerCase();

    if (builder.specialties && targetCategories.length > 0) {
      const specialtyMatches = builder.specialties.filter((spec: string) => {
        const lowerSpec = spec.toLowerCase();
        return targetCategories.some(cat => cat.includes(lowerSpec) || lowerSpec.includes(cat));
      });
      matchScore += specialtyMatches.length * 20;
    }

    if (builder.bio && targetStyle) {
      if (builder.bio.toLowerCase().includes(targetStyle)) {
        matchScore += 25;
      }
    }

    if (builder.portfolioImages && builder.portfolioImages.length > 0) {
      matchScore += 30;
    }

    return Math.min(matchScore, 95);
  }

  static estimatePrice(complexity: string) {
    if (complexity === 'Simple') return '$500 - $1,500';
    if (complexity === 'Moderate') return '$1,500 - $4,000';
    return '$4,000 - $15,000';
  }

  static estimateTimeframe(complexity: string) {
    if (complexity === 'Simple') return '2-4 weeks';
    if (complexity === 'Moderate') return '4-8 weeks';
    return '8-16 weeks';
  }
}
