export enum AppStage {
    DESIGN = 'DESIGN',
    INPUT = 'INPUT',
    ANALYSIS = 'ANALYSIS',
    VISUALIZATION = 'VISUALIZATION'
}

export type Language = 'en' | 'zh';

export interface GroupDesign {
    id: string;
    name: string;
    description: string;
    recommendedN: number;
}

export interface ExperimentDesign {
    objective: string;
    groups: GroupDesign[];
    recommendedTest: string;
    reasoning: string;
}

// Map group ID to array of numeric values
export interface ExperimentData {
    [groupId: string]: number[];
}

export interface AnalysisResult {
    testUsed: string;
    pValue: string | number;
    significanceLevel: string;
    summary: string;
    detailedInterpretation: string;
    methodologyReasoning: string;
}

export interface ChartConfig {
    type: 'bar' | 'box' | 'scatter' | 'line';
    title: string;
}

export interface Project {
    id: string;
    name: string;
    description?: string;
    createdAt: number;
    lastModified: number;
    currentStage: AppStage;
    design: ExperimentDesign | null;
    data: ExperimentData;
    analysisResult: AnalysisResult | null;
}