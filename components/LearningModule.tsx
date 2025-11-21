
import React, { useState } from 'react';
import { Language } from '../types';
import { useTranslation } from '../constants/i18n';
import { BookOpen, Activity, BarChart2, PieChart, Scale, FileCheck, ArrowLeft, Calculator, Lightbulb, Sigma } from 'lucide-react';

interface LearningModuleProps {
    lang: Language;
}

interface Topic {
    id: string;
    title: string;
    description: string;
    requirements: string;
    icon: React.ElementType;
    category: 'comparison' | 'relationship' | 'categorical';
    // Keys for detailed content
    scenarioKey: string;
    formulaKey: string;
    step1Key: string;
    step2Key: string;
    step3Key: string;
    interpKey: string;
    // Example data stricture
    exampleData: { label: string; values: string | number[] }[];
}

export const LearningModule: React.FC<LearningModuleProps> = ({ lang }) => {
    const t = useTranslation(lang);
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

    const topics: Topic[] = [
        {
            id: 'ttest',
            title: t.learn_ttest_title,
            description: t.learn_ttest_desc,
            requirements: t.learn_ttest_req,
            icon: Scale,
            category: 'comparison',
            scenarioKey: 'learn_ttest_scenario',
            formulaKey: 'learn_ttest_formula',
            step1Key: 'learn_ttest_step1',
            step2Key: 'learn_ttest_step2',
            step3Key: 'learn_ttest_step3',
            interpKey: 'learn_ttest_interp',
            exampleData: [
                { label: 'Group A (Fertilizer)', values: [12, 15, 14, 16, 13] },
                { label: 'Group B (Control)', values: [8, 9, 10, 8, 7] }
            ]
        },
        {
            id: 'anova',
            title: t.learn_anova_title,
            description: t.learn_anova_desc,
            requirements: t.learn_anova_req,
            icon: BarChart2,
            category: 'comparison',
            scenarioKey: 'learn_anova_scenario',
            formulaKey: 'learn_anova_formula',
            step1Key: 'learn_anova_step1',
            step2Key: 'learn_anova_step2',
            step3Key: 'learn_anova_step3',
            interpKey: 'learn_anova_interp',
            exampleData: [
                { label: 'Low Carb', values: [5, 6, 4, 5] },
                { label: 'Low Fat', values: [2, 3, 2, 4] },
                { label: 'Mediterranean', values: [4, 5, 5, 4] }
            ]
        },
        {
            id: 'paired',
            title: t.learn_paired_title,
            description: t.learn_paired_desc,
            requirements: t.learn_paired_req,
            icon: Activity,
            category: 'comparison',
            scenarioKey: 'learn_paired_scenario',
            formulaKey: 'learn_paired_formula',
            step1Key: 'learn_paired_step1',
            step2Key: 'learn_paired_step2',
            step3Key: 'learn_paired_step3',
            interpKey: 'learn_paired_interp',
            exampleData: [
                { label: 'Before (kg)', values: [80, 85, 90, 78] },
                { label: 'After (kg)', values: [78, 82, 88, 75] }
            ]
        },
        {
            id: 'mann',
            title: t.learn_mann_title,
            description: t.learn_mann_desc,
            requirements: t.learn_mann_req,
            icon: Scale,
            category: 'comparison',
            scenarioKey: 'learn_mann_scenario',
            formulaKey: 'learn_mann_formula',
            step1Key: 'learn_mann_step1',
            step2Key: 'learn_mann_step2',
            step3Key: 'learn_mann_step3',
            interpKey: 'learn_mann_interp',
            exampleData: [
                { label: 'Store A (Ratings)', values: [1, 2, 1, 5, 2] },
                { label: 'Store B (Ratings)', values: [4, 5, 5, 3, 5] }
            ]
        },
        {
            id: 'pearson',
            title: t.learn_pearson_title,
            description: t.learn_pearson_desc,
            requirements: t.learn_pearson_req,
            icon: Activity,
            category: 'relationship',
            scenarioKey: 'learn_pearson_scenario',
            formulaKey: 'learn_pearson_formula',
            step1Key: 'learn_pearson_step1',
            step2Key: 'learn_pearson_step2',
            step3Key: 'learn_pearson_step3',
            interpKey: 'learn_pearson_interp',
            exampleData: [
                { label: 'Hours Studied', values: [1, 2, 3, 4, 5] },
                { label: 'Exam Score', values: [60, 65, 75, 85, 90] }
            ]
        },
        {
            id: 'chisq',
            title: t.learn_chisq_title,
            description: t.learn_chisq_desc,
            requirements: t.learn_chisq_req,
            icon: PieChart,
            category: 'categorical',
            scenarioKey: 'learn_chisq_scenario',
            formulaKey: 'learn_chisq_formula',
            step1Key: 'learn_chisq_step1',
            step2Key: 'learn_chisq_step2',
            step3Key: 'learn_chisq_step3',
            interpKey: 'learn_chisq_interp',
            exampleData: [
                { label: 'Preference: Coffee', values: "Male: 30, Female: 10" },
                { label: 'Preference: Tea', values: "Male: 10, Female: 30" }
            ]
        }
    ];

    const categories = [
        { id: 'all', label: lang === 'en' ? 'All' : '全部' },
        { id: 'comparison', label: t.learn_cat_comparison },
        { id: 'relationship', label: t.learn_cat_relationship },
        { id: 'categorical', label: t.learn_cat_categorical },
    ];

    const selectedTopic = topics.find(t => t.id === selectedTopicId);

    // --- Detail View ---
    if (selectedTopic) {
        const Icon = selectedTopic.icon;
        return (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500 pb-10">
                <button 
                    onClick={() => setSelectedTopicId(null)}
                    className="group flex items-center text-sm text-slate-500 hover:text-indigo-600 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
                    {t.learn_back}
                </button>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    {/* Header */}
                    <div className="bg-slate-50 p-6 border-b border-slate-100">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-white rounded-xl shadow-sm text-indigo-600">
                                <Icon className="w-8 h-8" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">{selectedTopic.title}</h2>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 mt-2">
                                    {selectedTopic.category.toUpperCase()}
                                </span>
                            </div>
                        </div>
                        <p className="text-slate-600 text-lg leading-relaxed max-w-3xl">
                            {selectedTopic.description}
                        </p>
                    </div>

                    <div className="p-6 space-y-8">
                        {/* Requirements & Scenario */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-amber-50 p-5 rounded-xl border border-amber-100">
                                <div className="flex items-center mb-3 text-amber-800">
                                    <FileCheck className="w-5 h-5 mr-2" />
                                    <h3 className="font-semibold">Data Requirements</h3>
                                </div>
                                <p className="text-sm text-amber-900/80 leading-relaxed">
                                    {selectedTopic.requirements}
                                </p>
                            </div>
                            <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                                <div className="flex items-center mb-3 text-blue-800">
                                    <Lightbulb className="w-5 h-5 mr-2" />
                                    <h3 className="font-semibold">{t.learn_scenario}</h3>
                                </div>
                                <p className="text-sm text-blue-900/80 leading-relaxed">
                                    {t[selectedTopic.scenarioKey as keyof typeof t]}
                                </p>
                            </div>
                        </div>

                        {/* Data Preview */}
                        <div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
                                <BarChart2 className="w-5 h-5 mr-2 text-slate-400" />
                                {t.learn_data_preview}
                            </h3>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 border border-slate-200 rounded-lg">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            {selectedTopic.exampleData.map((col, idx) => (
                                                <th key={idx} className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                                                    {col.label}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-slate-200">
                                        <tr>
                                            {selectedTopic.exampleData.map((col, idx) => (
                                                <td key={idx} className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-mono">
                                                    {Array.isArray(col.values) 
                                                        ? `[${col.values.join(', ')}]` 
                                                        : col.values}
                                                </td>
                                            ))}
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Calculation Process & Formula */}
                        <div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
                                <Calculator className="w-5 h-5 mr-2 text-slate-400" />
                                {t.learn_step_process}
                            </h3>

                            {/* Formula Card */}
                            <div className="bg-slate-900 text-slate-50 p-5 rounded-xl shadow-sm mb-6 relative overflow-hidden">
                                <div className="absolute right-0 top-0 opacity-10">
                                    <Sigma className="w-32 h-32 -mr-8 -mt-8" />
                                </div>
                                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center relative z-10">
                                    <Sigma className="w-4 h-4 mr-2" />
                                    {t.learn_formula}
                                </h3>
                                <div className="font-mono text-lg md:text-xl overflow-x-auto whitespace-nowrap py-2 text-center text-emerald-400 relative z-10">
                                    {t[selectedTopic.formulaKey as keyof typeof t]}
                                </div>
                            </div>

                            <div className="space-y-6 relative pl-4 border-l-2 border-slate-200">
                                <div className="relative">
                                    <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-slate-300"></div>
                                    <p className="text-slate-700 leading-relaxed whitespace-pre-line">{t[selectedTopic.step1Key as keyof typeof t]}</p>
                                </div>
                                <div className="relative">
                                    <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-slate-300"></div>
                                    <p className="text-slate-700 leading-relaxed whitespace-pre-line">{t[selectedTopic.step2Key as keyof typeof t]}</p>
                                </div>
                                <div className="relative">
                                    <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-indigo-400"></div>
                                    <p className="text-slate-900 font-medium leading-relaxed whitespace-pre-line">{t[selectedTopic.step3Key as keyof typeof t]}</p>
                                </div>
                            </div>
                        </div>

                        {/* Interpretation */}
                        <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100">
                            <h3 className="text-emerald-800 font-semibold mb-2 flex items-center">
                                <Scale className="w-5 h-5 mr-2" />
                                {t.learn_interpretation}
                            </h3>
                            <p className="text-emerald-900 text-sm leading-relaxed">
                                {t[selectedTopic.interpKey as keyof typeof t]}
                            </p>
                        </div>

                    </div>
                </div>
            </div>
        );
    }

    // --- Main List View ---
    const filteredTopics = activeCategory === 'all' 
        ? topics 
        : topics.filter(topic => topic.category === activeCategory);

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
                {categories.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                            activeCategory === cat.id
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        {cat.label}
                    </button>
                ))}
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredTopics.map((topic) => {
                    const Icon = topic.icon;
                    return (
                        <div 
                            key={topic.id} 
                            onClick={() => setSelectedTopicId(topic.id)}
                            className="group bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer"
                        >
                            <div className="flex items-start mb-3">
                                <div className="p-2 bg-indigo-50 rounded-lg mr-3 group-hover:bg-indigo-100 transition-colors">
                                    <Icon className="h-6 w-6 text-indigo-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900 text-lg group-hover:text-indigo-700 transition-colors">{topic.title}</h3>
                                    <span className="inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-500 uppercase tracking-wider">
                                        {topic.category}
                                    </span>
                                </div>
                            </div>
                            
                            <p className="text-slate-600 mb-4 text-sm leading-relaxed min-h-[40px]">
                                {topic.description}
                            </p>

                            <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                                <div className="flex items-start">
                                    <FileCheck className="h-4 w-4 text-slate-500 mr-2 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <span className="block text-xs font-bold text-slate-700 uppercase mb-0.5">Requirements</span>
                                        <p className="text-xs text-slate-600 leading-snug">
                                            {topic.requirements}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
