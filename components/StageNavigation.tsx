import React from 'react';
import { AppStage, Language } from '../types';
import { useTranslation } from '../constants/i18n';
import { Layout, PenTool, BarChart3, FileSpreadsheet } from 'lucide-react';

interface StageNavigationProps {
    currentStage: AppStage;
    setStage: (stage: AppStage) => void;
    isDesignReady: boolean;
    isDataReady: boolean;
    isAnalysisReady: boolean;
    lang: Language;
}

export const StageNavigation: React.FC<StageNavigationProps> = ({ 
    currentStage, 
    setStage,
    isDesignReady,
    isDataReady,
    isAnalysisReady,
    lang
}) => {
    const t = useTranslation(lang);
    
    const navItems = [
        { id: AppStage.DESIGN, label: t.step1, icon: PenTool, enabled: true },
        { id: AppStage.INPUT, label: t.step2, icon: FileSpreadsheet, enabled: isDesignReady },
        { id: AppStage.ANALYSIS, label: t.step3, icon: Layout, enabled: isDataReady },
        { id: AppStage.VISUALIZATION, label: t.step4, icon: BarChart3, enabled: isAnalysisReady },
    ];

    return (
        <div className="w-full bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
            <div className="max-w-5xl mx-auto px-4">
                <nav className="flex space-x-1 md:space-x-4 overflow-x-auto py-3" aria-label="Tabs">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentStage === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => item.enabled && setStage(item.id)}
                                disabled={!item.enabled}
                                className={`
                                    group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all whitespace-nowrap
                                    ${isActive 
                                        ? 'bg-indigo-50 text-indigo-700' 
                                        : item.enabled 
                                            ? 'text-slate-500 hover:text-slate-700 hover:bg-slate-50' 
                                            : 'text-slate-300 cursor-not-allowed'}
                                `}
                            >
                                <Icon className={`
                                    -ml-0.5 mr-2 h-4 w-4
                                    ${isActive ? 'text-indigo-500' : item.enabled ? 'text-slate-400 group-hover:text-slate-500' : 'text-slate-200'}
                                `} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
};