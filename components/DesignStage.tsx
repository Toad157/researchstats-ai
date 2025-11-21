import React, { useState, useEffect } from 'react';
import { ExperimentDesign, GroupDesign, Language } from '../types';
import { generateExperimentDesign, getStatisticalRecommendation } from '../services/geminiService';
import { useTranslation } from '../constants/i18n';
import { Loader2, CheckCircle2, AlertCircle, Sparkles, PenTool, Plus, Trash2, Calculator, Edit2 } from 'lucide-react';

interface DesignStageProps {
    design: ExperimentDesign | null;
    setDesign: (design: ExperimentDesign) => void;
    onComplete: () => void;
    lang: Language;
}

export const DesignStage: React.FC<DesignStageProps> = ({ design, setDesign, onComplete, lang }) => {
    const t = useTranslation(lang);
    const [mode, setMode] = useState<'ai' | 'manual'>('ai');
    const [objective, setObjective] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // Temporary state for the proposed design (before user confirms it)
    const [proposedDesign, setProposedDesign] = useState<{
        test: string,
        reasoning: string
    } | null>(null);

    // Manual/Editable Group State
    const [groups, setGroups] = useState<GroupDesign[]>([
        { id: '1', name: 'Control', description: '', recommendedN: 3 },
        { id: '2', name: 'Treatment', description: '', recommendedN: 3 }
    ]);

    // If a design already exists (passed from props), initialize local state with it
    useEffect(() => {
        if (design) {
            setObjective(design.objective);
            setGroups(design.groups);
            setProposedDesign({
                test: design.recommendedTest,
                reasoning: design.reasoning
            });
        }
    }, [design]);

    // --- AI Generation Handler ---
    const handleAiGenerate = async () => {
        if (!objective.trim()) return;
        setLoading(true);
        setError(null);
        try {
            // 1. Generate the design structure
            const result = await generateExperimentDesign(objective, lang);
            
            // 2. Populate the editable form with AI results
            setGroups(result.groups);
            setProposedDesign({
                test: result.recommendedTest,
                reasoning: result.reasoning
            });
            
            // 3. Switch to manual mode so user can see/edit the fields
            setMode('manual'); 
        } catch (err) {
            setError(t.error);
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // --- Manual Mode Handlers ---
    const addGroup = () => {
        const id = Date.now().toString();
        setGroups([...groups, { 
            id, 
            name: `${t.groupName} ${groups.length + 1}`, 
            description: '', 
            recommendedN: 3 
        }]);
    };

    const removeGroup = (id: string) => {
        if (groups.length <= 1) return;
        setGroups(groups.filter(g => g.id !== id));
    };

    const updateGroup = (id: string, field: keyof GroupDesign, value: string | number) => {
        setGroups(groups.map(g => 
            g.id === id ? { ...g, [field]: value } : g
        ));
    };

    const handleAnalyzeAndConfirm = async () => {
        if (!objective.trim()) {
            setError(t.pleaseEnterObj);
            return;
        }
        if (groups.some(g => !g.name.trim())) {
            setError(t.pleaseNameGroups);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            // We always re-check stats recommendation when confirming, 
            // in case the user modified the AI's groups.
            const statsRec = await getStatisticalRecommendation(objective, groups, lang);
            
            const completeDesign: ExperimentDesign = {
                objective,
                groups: groups,
                recommendedTest: statsRec.recommendedTest,
                reasoning: statsRec.reasoning
            };
            
            setDesign(completeDesign);
            setProposedDesign({
                test: statsRec.recommendedTest,
                reasoning: statsRec.reasoning
            });

        } catch (err) {
            setError(t.error);
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // --- Rendering ---

    // View: Finalized Design (Locked)
    if (design && !loading) {
        return (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 animate-in slide-in-from-bottom-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">{t.designPlan}</h2>
                        <p className="text-sm text-slate-500">{design.objective}</p>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setDesign(null as any)} // Reset to edit mode
                            className="flex items-center text-sm text-indigo-600 hover:text-indigo-800 px-3 py-1 font-medium"
                        >
                            <Edit2 className="w-3 h-3 mr-1" />
                            {t.editDesign}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {design.groups.map((group, idx) => (
                        <div key={idx} className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold text-indigo-900">{group.name}</h3>
                                <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-md font-mono">
                                    n = {group.recommendedN}
                                </span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">{group.description || "No specific description provided."}</p>
                        </div>
                    ))}
                </div>

                <div className="bg-indigo-50 rounded-lg p-5 mb-6 border border-indigo-100">
                    <div className="flex items-start">
                        <Calculator className="h-5 w-5 text-indigo-600 mr-3 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-semibold text-indigo-900 uppercase tracking-wider mb-2">{t.recStats}</h4>
                            <p className="text-indigo-800 font-medium mb-1">{design.recommendedTest}</p>
                            <p className="text-sm text-indigo-700/80 leading-relaxed">{design.reasoning}</p>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        onClick={onComplete}
                        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                    >
                        {t.acceptData}
                        <svg className="ml-2 -mr-1 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
        );
    }

    // View: Editable Form (Both for Initial Manual and AI-filled)
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Mode Selection (Only if we haven't generated a proposed design yet) */}
            {!proposedDesign && (
                <div className="flex justify-center mb-8">
                    <div className="bg-slate-100 p-1 rounded-xl inline-flex">
                        <button
                            onClick={() => setMode('ai')}
                            className={`flex items-center px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                mode === 'ai' 
                                    ? 'bg-white text-indigo-600 shadow-sm' 
                                    : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <Sparkles className="w-4 h-4 mr-2" />
                            {t.modeAI}
                        </button>
                        <button
                            onClick={() => setMode('manual')}
                            className={`flex items-center px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                mode === 'manual' 
                                    ? 'bg-white text-indigo-600 shadow-sm' 
                                    : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <PenTool className="w-4 h-4 mr-2" />
                            {t.modeManual}
                        </button>
                    </div>
                </div>
            )}

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h2 className="text-xl font-semibold text-slate-800 mb-4">{t.objTitle}</h2>
                <p className="text-slate-500 mb-4 text-sm">
                    {mode === 'ai' && !proposedDesign ? t.objDescAI : t.objDescManual}
                </p>
                
                <input
                    type="text"
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    placeholder={mode === 'ai' ? t.objPlaceholderAI : t.objPlaceholderManual}
                    className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-3 border mb-6"
                    autoFocus={!proposedDesign}
                />

                {/* Manual Group Editor (Shown if Manual Mode OR if AI has proposed a design) */}
                {(mode === 'manual' || proposedDesign) && (
                    <div className="mb-6 space-y-4 animate-in fade-in">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-medium text-slate-700">{t.groupsTitle}</h3>
                            <button 
                                onClick={addGroup}
                                className="text-xs flex items-center font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2 py-1 rounded"
                            >
                                <Plus className="w-3 h-3 mr-1" /> {t.addGroup}
                            </button>
                        </div>
                        
                        <div className="space-y-3">
                            {groups.map((group) => (
                                <div key={group.id} className="flex gap-3 items-start p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3">
                                        <div className="sm:col-span-4">
                                            <label className="block text-xs text-slate-500 mb-1">{t.groupName}</label>
                                            <input 
                                                type="text" 
                                                value={group.name}
                                                onChange={(e) => updateGroup(group.id, 'name', e.target.value)}
                                                className="w-full rounded border-slate-300 text-sm py-1.5"
                                                placeholder="e.g. Control"
                                            />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs text-slate-500 mb-1">{t.replicates}</label>
                                            <input 
                                                type="number" 
                                                min="2"
                                                value={group.recommendedN}
                                                onChange={(e) => updateGroup(group.id, 'recommendedN', parseInt(e.target.value) || 0)}
                                                className="w-full rounded border-slate-300 text-sm py-1.5"
                                            />
                                        </div>
                                        <div className="sm:col-span-6">
                                            <label className="block text-xs text-slate-500 mb-1">{t.groupDesc}</label>
                                            <input 
                                                type="text" 
                                                value={group.description}
                                                onChange={(e) => updateGroup(group.id, 'description', e.target.value)}
                                                className="w-full rounded border-slate-300 text-sm py-1.5"
                                                placeholder="..."
                                            />
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => removeGroup(group.id)}
                                        className="mt-6 text-slate-400 hover:text-red-500"
                                        title="Remove Group"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex justify-end pt-4 border-t border-slate-100">
                    {mode === 'ai' && !proposedDesign ? (
                         <button
                            onClick={handleAiGenerate}
                            disabled={loading || !objective.trim()}
                            className="inline-flex items-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none transition-all"
                        >
                            {loading ? (
                                <><Loader2 className="animate-spin h-4 w-4 mr-2" />{t.loading}</>
                            ) : (
                                <><Sparkles className="w-4 h-4 mr-2" />{t.genPlan}</>
                            )}
                        </button>
                    ) : (
                        <button
                            onClick={handleAnalyzeAndConfirm}
                            disabled={loading}
                            className="inline-flex items-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none transition-all"
                        >
                            {loading ? (
                                <><Loader2 className="animate-spin h-4 w-4 mr-2" />{t.loading}</>
                            ) : (
                                <><Calculator className="w-4 h-4 mr-2" />{t.analyzeDesign}</>
                            )}
                        </button>
                    )}
                </div>

                {error && (
                    <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-center text-sm animate-in fade-in">
                        <AlertCircle className="h-4 w-4 mr-2" />
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
};