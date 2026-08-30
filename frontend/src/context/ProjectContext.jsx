import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { projectApi } from '../services/api';
import { useAuth } from './AuthContext';

const ProjectContext = createContext();

export function ProjectProvider({ children }) {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoadingProjects(true);
    try {
      const res = await projectApi.getAll();
      const list = res.data.projects || [];
      setProjects(list);
      setActiveProject((current) => {
        if (!current) return current;
        return list.find((p) => p.id === current.id) || current;
      });
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadProjects();
    } else {
      setProjects([]);
      setActiveProject(null);
    }
  }, [user, loadProjects]);

  const createProject = async (payload) => {
    const res = await projectApi.create(payload);
    const project = res.data.project;
    setProjects((prev) => [project, ...prev]);
    setActiveProject(project);
    return res.data;
  };

  const openProject = async (id) => {
    const res = await projectApi.getById(id);
    const project = res.data.project;
    setActiveProject(project);
    setProjects((prev) => prev.map((p) => (p.id === project.id ? { ...p, ...project } : p)));
    return res.data;
  };

  const updateProject = async (id, updates) => {
    const res = await projectApi.update(id, updates);
    const project = res.data.project;
    setActiveProject((current) => (current?.id === id ? project : current));
    setProjects((prev) => prev.map((p) => (p.id === id ? project : p)));
    return project;
  };

  const deleteProject = async (id) => {
    await projectApi.delete(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setActiveProject((current) => (current?.id === id ? null : current));
  };

  const proceedToPrototype = async (id, options) => {
    const res = await projectApi.proceedToPrototype(id, options);
    const project = res.data.project;
    setActiveProject(project);
    setProjects((prev) => prev.map((p) => (p.id === id ? project : p)));
    return res.data;
  };

  const closeProject = () => setActiveProject(null);

  return (
    <ProjectContext.Provider
      value={{
        projects,
        activeProject,
        loadingProjects,
        loadProjects,
        createProject,
        openProject,
        updateProject,
        deleteProject,
        proceedToPrototype,
        closeProject,
        setActiveProject
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  return useContext(ProjectContext);
}
