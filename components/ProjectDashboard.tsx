import React, { useState } from 'react';
import { Project, Language } from '../types';
import { createNewProject, deleteProject, exportProject } from '../services/storageService';
import { useTranslation } from '../constants/i18n';
import { Plus, FolderOpen, Trash2, Download, Clock, FileText, GraduationCap, LayoutGrid } from 'lucide-react';
import { LearningModule } from './LearningModule';

interface ProjectDashboardProps {
    projects: Project[];
    onSelectProject: (project: Project) => void;
    onProjectsChange: () => void;
    lang: Language;
}

export const ProjectDashboard: React.FC<ProjectDashboardProps> = ({ projects, onSelectProject, onProjectsChange, lang }) => {
    const t = useTranslation(lang);
    const [activeTab, setActiveTab] = useState<'projects' | 'learning'>('projects');
    const [isCreating, setIsCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [newDesc, setNewDesc] = useState('');

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newName.trim()) return;
        
        const project = createNewProject(newName, newDesc);
        setNewName('');
        setNewDesc('');
        setIsCreating(false);
        onProjectsChange();
        onSelectProject(project);
    };

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (confirm(t.deleteConfirm)) {
            deleteProject(id);
            onProjectsChange();
        }
    };

    const handleExport = (e: React.MouseEvent, project: Project) => {
        e.stopPropagation();
        exportProject(project);
    };

    const formatDate = (ts: number) => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

    return (
        <div className="max-w-6xl mx-auto p-6 animate-in fade-in duration-500">
            
            {/* Tabs Header */}
            <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4 border-b border-slate-200 pb-1">
                <div className="flex space-x-8">
                    <button
                        onClick={() => setActiveTab('projects')}
                        className={`flex items-center pb-3 border-b-2 transition-colors ${
                            activeTab === 'projects' 
                                ? 'border-indigo-600 text-indigo-600' 
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        <LayoutGrid className="h-5 w-5 mr-2" />
                        <span className="font-medium text-lg">{t.myProjects}</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('learning')}
                        className={`flex items-center pb-3 border-b-2 transition-colors ${
                            activeTab === 'learning' 
                                ? 'border-indigo-600 text-indigo-600' 
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        <GraduationCap className="h-5 w-5 mr-2" />
                        <span className="font-medium text-lg">{t.statsGuide}</span>
                    </button>
                </div>

                {activeTab === 'projects' && (
                    <button
                        onClick={() => setIsCreating(true)}
                        className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm transition-colors mb-2 md:mb-0"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        {t.newProject}
                    </button>
                )}
            </div>

            {/* Content Area */}
            {activeTab === 'learning' ? (
                <div>
                    <div className="mb-6">
                        <p className="text-slate-500">{t.statsGuideDesc}</p>
                    </div>
                    <LearningModule lang={lang} />
                </div>
            ) : (
                <>
                    {isCreating && (
                        <div className="mb-8 bg-white p-6 rounded-xl border border-indigo-100 shadow-md animate-in slide-in-from-top-2">
                            <form onSubmit={handleCreate}>
                                <h3 className="text-lg font-semibold text-slate-800 mb-4">{t.createProject}</h3>
                                <div className="grid gap-4 mb-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{t.projectName}</label>
                                        <input
                                            autoFocus
                                            type="text"
                                            value={newName}
                                            onChange={e => setNewName(e.target.value)}
                                            className="w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                            placeholder="..."
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">{t.projectDesc}</label>
                                        <input
                                            type="text"
                                            value={newDesc}
                                            onChange={e => setNewDesc(e.target.value)}
                                            className="w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                            placeholder="..."
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsCreating(false)}
                                        className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-md"
                                    >
                                        {t.cancel}
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                    >
                                        {t.createProject}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {projects.length === 0 && !isCreating ? (
                        <div className="text-center py-20 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                            <FolderOpen className="h-12 w-12 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-medium text-slate-900">{t.noProjects}</h3>
                            <p className="text-slate-500 mb-6">{t.noProjectsDesc}</p>
                            <button
                                onClick={() => setIsCreating(true)}
                                className="inline-flex items-center px-4 py-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg font-medium"
                            >
                                <Plus className="h-5 w-5 mr-2" />
                                {t.createProject}
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {projects.map(project => (
                                <div 
                                    key={project.id}
                                    onClick={() => onSelectProject(project)}
                                    className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer group flex flex-col"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
                                            <FolderOpen className="h-6 w-6" />
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={(e) => handleExport(e, project)}
                                                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md"
                                                title="Export JSON"
                                            >
                                                <Download className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={(e) => handleDelete(e, project.id)}
                                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md"
                                                title="Delete Project"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <h3 className="font-semibold text-slate-800 mb-1 truncate">{project.name}</h3>
                                    <p className="text-sm text-slate-500 mb-4 line-clamp-2 h-10">
                                        {project.description || "No description provided."}
                                    </p>

                                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                                        <div className="flex items-center">
                                            <Clock className="h-3 w-3 mr-1" />
                                            {formatDate(project.lastModified)}
                                        </div>
                                        <div className="flex items-center font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                                            <FileText className="h-3 w-3 mr-1" />
                                            {project.currentStage}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};