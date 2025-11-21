import { GoogleGenAI, Type } from "@google/genai";
import { ExperimentDesign, ExperimentData, AnalysisResult, GroupDesign, Language } from "../types";

const getAiClient = () => {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateExperimentDesign = async (objective: string, lang: Language): Promise<ExperimentDesign> => {
    const ai = getAiClient();
    const languageName = lang === 'zh' ? 'Simplified Chinese' : 'English';
    
    const prompt = `
    You are an expert statistician and experimental designer.
    The user wants to perform an experiment with the following objective: "${objective}".
    
    Please design a robust experimental grouping scheme. 
    Recommend the number of replicates (n) per group based on standard statistical power (80%) and alpha (0.05) for a typical biological or scientific study of this nature.
    Explain the recommended statistical test.
    
    IMPORTANT: Provide all text fields (name, description, reasoning, recommendedTest) in ${languageName}.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    objective: { type: Type.STRING },
                    groups: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                id: { type: Type.STRING },
                                name: { type: Type.STRING },
                                description: { type: Type.STRING },
                                recommendedN: { type: Type.NUMBER },
                            },
                            required: ["id", "name", "description", "recommendedN"]
                        }
                    },
                    recommendedTest: { type: Type.STRING },
                    reasoning: { type: Type.STRING }
                },
                required: ["objective", "groups", "recommendedTest", "reasoning"]
            }
        }
    });

    if (!response.text) {
        throw new Error("No response from AI");
    }

    return JSON.parse(response.text) as ExperimentDesign;
};

export const getStatisticalRecommendation = async (objective: string, groups: GroupDesign[], lang: Language): Promise<{recommendedTest: string, reasoning: string}> => {
    const ai = getAiClient();
    const languageName = lang === 'zh' ? 'Simplified Chinese' : 'English';

    const groupSummary = groups.map(g => `- Group: ${g.name} (n=${g.recommendedN}): ${g.description}`).join('\n');

    const prompt = `
    You are an expert statistician.
    The user has manually designed an experiment with the following structure:
    
    Objective: "${objective}"
    
    Groups Defined:
    ${groupSummary}
    
    Based strictly on this grouping structure (number of groups, independent variable type implying by names, sample sizes), recommend the most appropriate statistical test.
    
    IMPORTANT: Provide the output in JSON. All text fields (reasoning, recommendedTest) MUST be in ${languageName}.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    recommendedTest: { type: Type.STRING },
                    reasoning: { type: Type.STRING }
                },
                required: ["recommendedTest", "reasoning"]
            }
        }
    });

    if (!response.text) {
        throw new Error("No response from AI");
    }

    return JSON.parse(response.text) as {recommendedTest: string, reasoning: string};
};

export const analyzeExperimentData = async (design: ExperimentDesign, data: ExperimentData, lang: Language): Promise<AnalysisResult> => {
    const ai = getAiClient();
    const languageName = lang === 'zh' ? 'Simplified Chinese' : 'English';

    // Prepare data string for context
    const dataSummary = design.groups.map(g => {
        const values = data[g.id] || [];
        return `${g.name} (n=${values.length}): [${values.join(', ')}]`;
    }).join('\n');

    const prompt = `
    You are a statistical analysis engine.
    
    Experiment Objective: ${design.objective}
    Recommended Test was: ${design.recommendedTest}
    
    Here is the raw data collected:
    ${dataSummary}
    
    Please perform the appropriate statistical analysis on this data. 
    If the data allows, perform the calculation (e.g., T-Test, ANOVA, Chi-Square) and report the P-value.
    If exact calculation is not possible due to token limits, estimate based on the distribution provided, but strictly format the output as if it were a formal report.
    
    IMPORTANT: Provide a clear, plain-language interpretation of the results in ${languageName}.
    The P-value and Significance Level should be standard notation.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    testUsed: { type: Type.STRING },
                    pValue: { type: Type.STRING, description: "The calculated P-value, e.g. '0.042' or '< 0.001'" },
                    significanceLevel: { type: Type.STRING, description: "e.g., '*', '**', 'ns'" },
                    summary: { type: Type.STRING, description: "A one sentence summary of the result." },
                    detailedInterpretation: { type: Type.STRING, description: "Detailed explanation of what the results mean for the hypothesis." },
                    methodologyReasoning: { type: Type.STRING, description: "Why this specific test was chosen based on the data structure." }
                },
                required: ["testUsed", "pValue", "summary", "detailedInterpretation", "methodologyReasoning", "significanceLevel"]
            }
        }
    });

    if (!response.text) {
        throw new Error("No response from AI");
    }

    return JSON.parse(response.text) as AnalysisResult;
};