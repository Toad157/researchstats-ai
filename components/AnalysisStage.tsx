import React, { useState, useEffect } from 'react';
import { ExperimentDesign, ExperimentData, AnalysisResult, Language } from '../types';
import { analyzeExperimentData } from '../services/geminiService';
import { useTranslation } from '../constants/i18n';
import { Loader2, FileText, BrainCircuit, Microscope, RefreshCw, ArrowRight, AlertCircle } from 'lucide-react';

interface AnalysisStageProps {
    design: ExperimentDesign;
    data: ExperimentData;
    savedResult: AnalysisResult | null;
    onAnalysisComplete: (result: AnalysisResult) => void;
    onNext: () => void;
    lang: Language;
}

export const AnalysisStage: React.FC<AnalysisStageProps> = ({ design, data, savedResult, onAnalysisComplete, onNext, lang }) => {
    const t = useTranslation(lang);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const performAnalysis = async () => {
        setLoading(true);
        setError(null);
        try {
            const analysis = await analyzeExperimentData(design, data, lang);
            onAnalysisComplete(analysis);
        } catch (err) {
            console.error(err);
            setError(t.error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Only run analysis if we don't have a saved result
        if (!savedResult) {
            performAnalysis();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-xl shadow-sm border border-slate-100 animate-in fade-in">
                <Loader2 className="h-12 w-12 text-indigo-600 animate-spin mb-4" />
                <p className="text-slate-600 font-medium">{t.runningTests}</p>
                <p className="text-slate-400 text-sm mt-2">{t.crunching}</p>
            </div>
        );
    }

    if (error) {
        return (
             <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center text-red-700 flex flex-col items-center animate-in fade-in">
                 <AlertCircle className="h-10 w-10 mb-3 text-red-500" />
                 <p className="mb-4">{error}</p>
                 <button 
                    onClick={performAnalysis}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                 >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    {t.retry}
                 </button>
             </div>
        );
    }

    const result = savedResult;

    if (!result) return null;

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Key Result Card */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="bg-slate-50 border-b border-slate-100 p-4 flex justify-between items-center">
                        <div className="flex items-center">
                            <Microscope className="h-5 w-5 text-indigo-600 mr-2" />
                            <h3 className="font-semibold text-slate-800">{t.analysisResult}</h3>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-mono font-medium ${
                            result.pValue.toString().includes('<') || parseFloat(result.pValue as string) < 0.05 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-slate-100 text-slate-600'
                        }`}>
                            P: {result.pValue} {result.significanceLevel}
                        </span>
                    </div>
                    <div className="p-6">
                        <h4 className="text-xl font-medium text-slate-900 mb-2">{result.summary}</h4>
                        <p className="text-slate-600 leading-relaxed">{result.detailedInterpretation}</p>
                    </div>
                    <div className="bg-slate-50 p-4 border-t border-slate-100">
                        <div className="flex items-start">
                            <BrainCircuit className="h-5 w-5 text-slate-400 mr-2 mt-0.5" />
                            <div>
                                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.testUsed}</span>
                                <p className="text-sm font-medium text-slate-700">{result.testUsed}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Methodology Card */}
                <div className="bg-indigo-50 rounded-xl shadow-sm border border-indigo-100 p-6">
                    <div className="flex items-center mb-4 text-indigo-900">
                        <FileText className="h-5 w-5 mr-2" />
                        <h3 className="font-semibold">{t.methodology}</h3>
                    </div>
                    <p className="text-sm text-indigo-800 leading-relaxed mb-6">
                        {result.methodologyReasoning}
                    </p>
                    <div className="mt-auto">
                         <button
                            onClick={performAnalysis}
                            className="w-full inline-flex justify-center items-center px-4 py-2 border border-indigo-200 shadow-sm text-sm font-medium rounded-md text-indigo-700 bg-white hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            {t.reRun}
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    onClick={onNext}
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    {t.goToViz}
                    <ArrowRight className="ml-2 h-5 w-5" />
                </button>
            </div>
        </div>
    );
};