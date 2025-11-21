import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ExtractedCruiseData {
  cruiseName: string;
  cruiseLine: string;
  shipName: string;
  region: string;
  departurePort: string;
  arrivalPort: string;
  startDate: string;
  endDate: string;
  nights: number;
  cruiseType: 'Ocean' | 'River';
  ports: Array<{
    day: number;
    portName: string;
    arrival: string;
    departure: string;
  }>;
  basePrice: number;
  currency: string;
  description?: string;
  highlights?: string[];
  inclusions?: string[];
}

const EXTRACTION_PROMPT = `You are a cruise information extraction assistant. Your task is to analyze cruise brochure text and extract structured information.

Extract the following information from the text and return it as a JSON object:

{
  "cruiseName": "Name of the cruise itinerary",
  "cruiseLine": "Name of the cruise line company (e.g., Royal Caribbean, MSC, Costa)",
  "shipName": "Name of the ship",
  "region": "Geographic region (e.g., Mediterranean, Caribbean, Alaska, Asia)",
  "departurePort": "Port where cruise departs from",
  "arrivalPort": "Port where cruise arrives (often same as departure)",
  "startDate": "Departure date in YYYY-MM-DD format",
  "endDate": "Return date in YYYY-MM-DD format",
  "nights": "Number of nights as integer",
  "cruiseType": "Either 'Ocean' or 'River'",
  "ports": [
    {
      "day": 1,
      "portName": "Port or city name",
      "arrival": "Arrival time (HH:MM or empty string)",
      "departure": "Departure time (HH:MM or empty string)"
    }
  ],
  "basePrice": "Starting price as number (without currency symbols)",
  "currency": "Currency code (USD, KRW, EUR, etc.)",
  "description": "Brief description of the cruise",
  "highlights": ["Key highlight 1", "Key highlight 2"],
  "inclusions": ["What's included 1", "What's included 2"]
}

Important guidelines:
- If information is not found in the text, use reasonable defaults or empty strings
- For dates, convert to YYYY-MM-DD format
- For prices, extract only the numeric value
- For ports array, include all stops in chronological order
- Ensure all fields are present in the response
- Return ONLY valid JSON, no additional text

Analyze the following cruise brochure text:`;

export async function extractCruiseData(text: string): Promise<ExtractedCruiseData> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that extracts structured cruise information from unstructured text. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: `${EXTRACTION_PROMPT}\n\n${text}`
        }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    const extractedData = JSON.parse(content) as ExtractedCruiseData;
    
    // Validate required fields
    if (!extractedData.cruiseName || !extractedData.cruiseLine) {
      throw new Error('Missing required cruise information');
    }

    return extractedData;
  } catch (error) {
    console.error('Error extracting cruise data with AI:', error);
    throw new Error('Failed to extract cruise data using AI');
  }
}
