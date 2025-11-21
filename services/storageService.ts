import { Project, AppStage } from '../types';

const STORAGE_KEY = 'research_stats_projects';

export const getProjects = (): Project[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Failed to load projects", e);
        return [];
    }
};

export const saveProject = (project: Project): void => {
    const projects = getProjects();
    const index = projects.findIndex(p => p.id === project.id);
    
    const updatedProject = {
        ...project,
        lastModified: Date.now()
    };

    if (index >= 0) {
        projects[index] = updatedProject;
    } else {
        projects.push(updatedProject);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
};

export const createNewProject = (name: string, description: string): Project => {
    const newProject: Project = {
        id: crypto.randomUUID(),
        name,
        description,
        createdAt: Date.now(),
        lastModified: Date.now(),
        currentStage: AppStage.DESIGN,
        design: null,
        data: {},
        analysisResult: null
    };
    saveProject(newProject);
    return newProject;
};

export const deleteProject = (id: string): void => {
    const projects = getProjects().filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
};

export const exportProject = (project: Project): void => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${project.name.replace(/\s+/g, '_')}_export.json`);
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
};
