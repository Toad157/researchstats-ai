import React, { useState, useEffect } from 'react';
import { AppStage, ExperimentDesign, ExperimentData, AnalysisResult, Project, Language } from './types';
import { StageNavigation } from './components/StageNavigation';
import { DesignStage } from './components/DesignStage';
import { DataInputStage } from './components/DataInputStage';
import { AnalysisStage } from './components/AnalysisStage';
import { VizStage } from './components/VizStage';
import { ProjectDashboard } from './components/ProjectDashboard';
import { getProjects, saveProject } from './services/storageService';
import { useTranslation } from './constants/i18n';
import { FlaskConical, ChevronLeft, Globe } from 'lucide-react';

const App: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [currentProject, setCurrentProject] = useState<Project | null>(null);
    const [language, setLanguage] = useState<Language>('en');
    
    const t = useTranslation(language);

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'zh' : 'en');
    };

    // Load projects on mount
    useEffect(() => {
        setProjects(getProjects());
    }, []);

    const handleProjectsChange = () => {
        setProjects(getProjects());
    };

    const updateProject = (updates: Partial<Project>) => {
        if (!currentProject) return;

        const updatedProject = {
            ...currentProject,
            ...updates,
            lastModified: Date.now()
        };

        setCurrentProject(updatedProject);
        saveProject(updatedProject);
        
        // Update local list
        setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
    };

    // -- Wrappers for stage components to update the project object --

    const setDesign = (design: ExperimentDesign) => {
        updateProject({ design, currentStage: AppStage.INPUT });
    };

    const setData = (data: ExperimentData) => {
        updateProject({ data });
    };

    const handleAnalysisComplete = (result: AnalysisResult) => {
        updateProject({ analysisResult: result });
    };

    const setStage = (stage: AppStage) => {
        updateProject({ currentStage: stage });
    };

    // -- Derived State for Navigation --
    const design = currentProject?.design || null;
    const data = currentProject?.data || {};
    const stage = currentProject?.currentStage || AppStage.DESIGN;
    
    const isDesignReady = design !== null;
    const isDataReady = isDesignReady && Object.keys(data).length > 0 && Object.values(data).every((d) => (d as number[]).length >= 2);
    const isAnalysisReady = isDataReady; 

    // Shared Header Component
    const HeaderActions = () => (
        <button 
            onClick={toggleLanguage}
            className="flex items-center text-sm font-medium text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition-colors"
        >
            <Globe className="w-4 h-4 mr-1.5" />
            {language === 'en' ? 'English' : '中文'}
        </button>
    );

    // -- Render Dashboard if no project selected --
    if (!currentProject) {
        return (
            <div className="min-h-screen bg-slate-50 pb-20">
                <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                    <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
                        <div className="flex items-center">
                            <div className="bg-indigo-600 p-2 rounded-lg shadow-sm">
                                <FlaskConical className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-4">
                                 <h1 className="text-xl font-bold text-slate-900">{t.appName}</h1>
                                 <p className="text-xs text-slate-500">{t.dashboard}</p>
                            </div>
                        </div>
                        <HeaderActions />
                    </div>
                </header>
                <main className="py-8">
                    <ProjectDashboard 
                        projects={projects} 
                        onSelectProject={setCurrentProject}
                        onProjectsChange={handleProjectsChange}
                        lang={language}
                    />
                </main>
            </div>
        );
    }

    // -- Render Workspace --
    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
                <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center">
                        <button 
                            onClick={() => setCurrentProject(null)}
                            className="mr-4 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500 hover:text-slate-700"
                            title={t.backToDashboard}
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <div className="flex flex-col">
                             <h1 className="text-lg font-bold text-slate-900 flex items-center">
                                 {currentProject.name}
                             </h1>
                             <p className="text-xs text-slate-500 truncate max-w-[300px]">
                                 {currentProject.description || "Research Project"}
                             </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                         <div className="text-xs text-slate-400 hidden sm:block">
                            {t.autoSaving}
                        </div>
                        <HeaderActions />
                    </div>
                </div>
            </header>

            <StageNavigation 
                currentStage={stage} 
                setStage={setStage}
                isDesignReady={isDesignReady}
                isDataReady={isDataReady}
                isAnalysisReady={isAnalysisReady}
                lang={language}
            />

            <main className="max-w-5xl mx-auto px-4 py-8">
                {stage === AppStage.DESIGN && (
                    <DesignStage 
                        design={design} 
                        setDesign={setDesign} 
                        onComplete={() => setStage(AppStage.INPUT)}
                        lang={language}
                    />
                )}
                
                {stage === AppStage.INPUT && design && (
                    <DataInputStage 
                        design={design}
                        data={data}
                        setData={setData}
                        onComplete={() => setStage(AppStage.ANALYSIS)}
                        lang={language}
                    />
                )}

                {stage === AppStage.ANALYSIS && design && (
                    <AnalysisStage 
                        design={design}
                        data={data}
                        savedResult={currentProject.analysisResult}
                        onAnalysisComplete={handleAnalysisComplete}
                        onNext={() => setStage(AppStage.VISUALIZATION)}
                        lang={language}
                    />
                )}

                {stage === AppStage.VISUALIZATION && design && (
                    <VizStage 
                        design={design}
                        data={data}
                        lang={language}
                    />
                )}
            </main>
        </div>
    );
};

export default App;