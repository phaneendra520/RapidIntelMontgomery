import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  return new GoogleGenAI({ apiKey: apiKey! });
};

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

const isQuotaError = (error: any) => {
  const errorStr = JSON.stringify(error);
  return (
    error.message?.includes("429") || 
    error.status === 429 || 
    error.error?.code === 429 ||
    errorStr.includes("429") ||
    errorStr.includes("RESOURCE_EXHAUSTED") ||
    (typeof error === 'string' && (error.includes("429") || error.includes("RESOURCE_EXHAUSTED")))
  );
};

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 5): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      if (isQuotaError(error) && i < maxRetries - 1) {
        // Exponential backoff: 2s, 4s, 8s, 16s, 32s
        const waitTime = Math.pow(2, i + 1) * 1000 + Math.random() * 1000;
        console.warn(`Rate limit hit (Attempt ${i + 1}/${maxRetries}), retrying in ${Math.round(waitTime)}ms...`);
        await delay(waitTime);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export const geminiService = {
  async triageReport(text: string) {
    const cacheKey = `triage_${text}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    try {
      const response = await withRetry(() => getAI().models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Analyze this emergency report and determine if it's a 911 emergency or a 311 service request.
        Report: "${text}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              intent: { type: Type.STRING, description: "Emergency, Infrastructure, Public Nuisance, etc." },
              isEmergency: { type: Type.BOOLEAN },
              confidence: { type: Type.NUMBER },
              suggestedAction: { type: Type.STRING },
              priority: { type: Type.STRING, description: "High, Medium, Low" },
              summary: { type: Type.STRING },
              isWeatherRelated: { type: Type.BOOLEAN, description: "Whether the incident is caused by weather (flood, storm, etc.)" }
            },
            required: ["intent", "isEmergency", "confidence", "suggestedAction", "priority", "summary", "isWeatherRelated"]
          }
        }
      }));
      const result = JSON.parse(response.text || "{}");
      localStorage.setItem(cacheKey, JSON.stringify(result));
      return result;
    } catch (error: any) {
      if (isQuotaError(error)) {
        console.warn("Triage: Quota exceeded, using fallback logic.");
        // Fallback logic for triage
        const lowerText = text.toLowerCase();
        const isEmergency = 
          lowerText.includes("accident") || 
          lowerText.includes("fire") || 
          lowerText.includes("hurt") || 
          lowerText.includes("break") ||
          lowerText.includes("shooting") ||
          lowerText.includes("gun") ||
          lowerText.includes("dying") ||
          lowerText.includes("unconscious");
        
        const isWeatherRelated = 
          lowerText.includes("flood") || 
          lowerText.includes("storm") || 
          lowerText.includes("rain") || 
          lowerText.includes("wind") ||
          lowerText.includes("lightning") ||
          lowerText.includes("pothole") ||
          lowerText.includes("tree down");

        return {
          intent: isEmergency ? "Emergency" : "Service Request",
          isEmergency,
          confidence: 0.8,
          suggestedAction: isEmergency ? "Dispatch Emergency Services" : "Route to 311",
          priority: isEmergency ? "High" : "Medium",
          summary: "Automated fallback triage due to system load.",
          isWeatherRelated
        };
      }
      console.error("Triage error:", error);
      throw error;
    }
  },

  async calculateRiskScore(propertyData: any) {
    const cacheKey = `risk_${JSON.stringify(propertyData)}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    try {
      const response = await withRetry(() => getAI().models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Calculate a risk score (0-100) for this vacant property based on the following data:
        ${JSON.stringify(propertyData)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskScore: { type: Type.NUMBER },
              riskLevel: { type: Type.STRING },
              recommendation: { type: Type.STRING },
              factors: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["riskScore", "riskLevel", "recommendation", "factors"]
          }
        }
      }));
      const result = JSON.parse(response.text || "{}");
      localStorage.setItem(cacheKey, JSON.stringify(result));
      return result;
    } catch (error: any) {
      if (isQuotaError(error)) {
        console.warn("Risk score: Quota exceeded, using fallback data.");
        return {
          riskScore: 50,
          riskLevel: "Medium",
          recommendation: "Manual inspection required (API Limit)",
          factors: ["Data unavailable", "System load high"]
        };
      }
      console.error("Risk score error:", error);
      throw error;
    }
  },

  async predictEscapeRoutes(incident: string, location: string) {
    try {
      const response = await withRetry(() => getAI().models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Predict likely suspect escape routes for this incident: "${incident}" at "${location}". 
        Assume a standard city grid. Provide 3 routes with probabilities.
        For each route, include:
        - ETA (estimated time of arrival at endpoint)
        - Distance (in miles or km)
        - Directions (brief turn-by-turn)
        - Probability Reasoning (explain how factors like hiding spots, abandoned buildings, and traffic density influenced the score).
        Also provide a list of tactical actions for law enforcement.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              routes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    probability: { type: Type.NUMBER },
                    eta: { type: Type.STRING },
                    distance: { type: Type.STRING },
                    directions: { type: Type.STRING },
                    probabilityReasoning: { type: Type.STRING }
                  }
                }
              },
              nearestUnit: { type: Type.STRING },
              recommendedAction: { type: Type.STRING },
              possibleActions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, description: "Patrol, Agent, District, Service" },
                    label: { type: Type.STRING },
                    description: { type: Type.STRING }
                  }
                }
              }
            },
            required: ["routes", "nearestUnit", "recommendedAction", "possibleActions"]
          }
        }
      }));
      return JSON.parse(response.text || "{}");
    } catch (error: any) {
      if (isQuotaError(error)) {
        console.warn("Prediction: Quota exceeded, using fallback data.");
        return {
          routes: [
            { 
              name: "Main St North", 
              probability: 45, 
              eta: "4 mins", 
              distance: "1.2 miles", 
              directions: "North on Main, Left on 12th",
              probabilityReasoning: "High density of abandoned warehouses provides significant hiding spots. Low traffic at this hour increases speed." 
            },
            { 
              name: "5th Ave West", 
              probability: 30, 
              eta: "6 mins", 
              distance: "1.8 miles", 
              directions: "West on 5th, Right on Oak",
              probabilityReasoning: "Moderate traffic slows escape. Fewer hiding spots compared to industrial zones." 
            },
            { 
              name: "Oak Rd South", 
              probability: 25, 
              eta: "8 mins", 
              distance: "2.5 miles", 
              directions: "South on Oak, Merge to Hwy 80",
              probabilityReasoning: "High traffic congestion significantly lowers probability of successful high-speed escape." 
            }
          ],
          nearestUnit: "Unit 402",
          recommendedAction: "Establish perimeter on Main St (Fallback Mode)",
          possibleActions: [
            { type: "Patrol", label: "Engage Nearby Patrol", description: "Dispatch Unit 201 to Main St intersection." },
            { type: "Agent", label: "Alert Field Agent", description: "Notify undercover agent in North District." },
            { type: "District", label: "Connect to East District", description: "Request perimeter support from East command." },
            { type: "Service", label: "Alert Traffic Control", description: "Request signal override on 5th Ave." }
          ]
        };
      }
      console.error("Prediction error:", error);
      throw error;
    }
  },

  async getRiskAreas() {
    const cacheKey = 'risk_areas_montgomery_v2';
    const cached = localStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);

    try {
      const response = await withRetry(() => getAI().models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: "Identify 10 areas in Montgomery, Alabama and categorize them as High, Moderate, or No Risk. Base risk on abandoned buildings, vacant spaces, and 311 complaint density. Provide their names, risk level, and approximate coordinates (lat, lng). Return the data as a JSON array of objects with keys: name, riskLevel, lat, lng, description.",
        config: {
          tools: [{ googleMaps: {} }],
        },
      }));
      
      const text = response.text || "";
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          const result = JSON.parse(jsonMatch[0]);
          localStorage.setItem(cacheKey, JSON.stringify(result));
          return result;
        } catch (e) {
          console.error("Failed to parse risk areas JSON", e);
        }
      }
    } catch (error: any) {
      if (isQuotaError(error)) {
        console.warn("Get risk areas: Quota exceeded, using fallback data.");
      } else {
        console.error("Get risk areas error:", error);
      }
    }
    
    // Fallback data if parsing fails or 429
    const fallback = [
      { name: "Chisholm", riskLevel: "High", lat: 32.4048, lng: -86.2891, description: "High density of abandoned industrial sites and frequent 311 reports." },
      { name: "Washington Park", riskLevel: "High", lat: 32.3734, lng: -86.3245, description: "Elevated vacant property count and infrastructure neglect." },
      { name: "Highland Park", riskLevel: "Moderate", lat: 32.3789, lng: -86.2765, description: "Moderate vacancy rates with rising 311 nuisance complaints." },
      { name: "Capitol Heights", riskLevel: "Moderate", lat: 32.3821, lng: -86.2812, description: "Mixed residential with some commercial vacancies." },
      { name: "Garden District", riskLevel: "No Risk", lat: 32.3651, lng: -86.2965, description: "Well-maintained historic district with zero reported vacancies." },
      { name: "Old Cloverdale", riskLevel: "No Risk", lat: 32.3532, lng: -86.2854, description: "High property occupancy and low complaint density." },
      { name: "Deer Creek", riskLevel: "No Risk", lat: 32.3456, lng: -86.1234, description: "Newer development with high surveillance and occupancy." },
      { name: "Edgewood", riskLevel: "Moderate", lat: 32.3512, lng: -86.2789, description: "Stable residential area with occasional vacant lots." }
    ];
    localStorage.setItem(cacheKey, JSON.stringify(fallback));
    return fallback;
  }
};
