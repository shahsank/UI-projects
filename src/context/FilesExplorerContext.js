import React, {
  useEffect,
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
} from 'react';

const FilesExplorerContext = createContext();

const STORAGE_KEYS = {
  ALL_FILES: 'fileExplorer_allFiles',
  CURRENT_FILE_ID: 'fileExplorer_currentFileId',
  ROOT_ID: 'fileExplorer_rootId',
  COLLAPSED_FOLDERS: 'fileExplorer_collapsedFolders',
};

export const useFilesExplorer = () => {
  const context = useContext(FilesExplorerContext);
  if (!context) {
    throw new Error(
      'useFilesExplorer must be used within a FilesExplorerProvider'
    );
  }
  return context;
};

export const FilesExplorerProvider = ({ children }) => {
  const defaultRootId = useMemo(() => Date.now().toString(), []);

  const [rootId, setRootId] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.ROOT_ID);
    return stored || defaultRootId;
  });

  // Helper function to create initial state
  const createInitialState = () => {
    const newRootId = Date.now().toString();
    const rootFile = {
      id: newRootId,
      name: 'Root',
      type: 'folder',
      children: [],
      parent: null,
    };
    setRootId(newRootId);
    return { [newRootId]: rootFile };
  };

  const [allFiles, setAllFiles] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.ALL_FILES);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return parsed;
      } catch (error) {
        console.error('Error parsing stored files:', error);
        // Fallback to creating new root
        return createInitialState();
      }
    }
    return createInitialState();
  });

  const [currentFileId, setCurrentFileId] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_FILE_ID);
    return stored || rootId;
  });

  const [collapsedFolders, setCollapsedFolders] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.COLLAPSED_FOLDERS);
    return stored ? new Set(JSON.parse(stored)) : new Set();
  });

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ALL_FILES, JSON.stringify(allFiles));
  }, [allFiles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_FILE_ID, currentFileId);
  }, [currentFileId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROOT_ID, rootId);
  }, [rootId]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.COLLAPSED_FOLDERS,
      JSON.stringify([...collapsedFolders])
    );
  }, [collapsedFolders]);

  const addFile = useCallback((fileName, parentFileId, type) => {
    console.log(fileName, parentFileId, type);

    setAllFiles(prev => {
      const isNameExists = prev[parentFileId].children.some(
        fileId => prev[fileId].name === fileName
      );
      let finalFileName = fileName;
      if (isNameExists) {
        finalFileName = `${fileName} (${parentFileId})`;
      }

      const newFile = {
        id: Date.now().toString(),
        name: finalFileName,
        parent: parentFileId,
        children: type === 'folder' ? [] : null,
        type: type,
        content: type === 'file' ? '' : null,
      };

      const parentFile = prev[parentFileId];
      const updatedParentFiles = [...parentFile.children, newFile.id];

      return {
        ...prev,
        [newFile.id]: newFile,
        [parentFileId]: { ...parentFile, children: updatedParentFiles },
      };
    });
  }, []);

  const deleteFile = useCallback(
    file => {
      const { id, parent } = file;

      setAllFiles(prev => {
        const parentFile = prev[parent];
        const newFiles = { ...prev };

        const recursivelyDeleteFile = fileId => {
          const file = newFiles[fileId];
          if (file && file.children) {
            file.children.forEach(childId => recursivelyDeleteFile(childId));
          }
          // Handle current file deletion
          if (currentFileId === id) {
            setCurrentFileId(rootId);
          }

          delete newFiles[fileId];
        };
        // delete newFiles[id];
        recursivelyDeleteFile(id);

        return {
          ...newFiles,
          [parent]: {
            ...parentFile,
            children: parentFile.children.filter(childId => childId !== id),
          },
        };
      });
    },
    [currentFileId, rootId]
  );

  const saveFile = useCallback((fileId, content) => {
    setAllFiles(prev => ({
      ...prev,
      [fileId]: {
        ...prev[fileId], // Use prev instead of allFiles
        content: content,
      },
    }));
  }, []);

  const toggleCollapse = useCallback(fileId => {
    setCollapsedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(fileId)) {
        newSet.delete(fileId);
      } else {
        newSet.add(fileId);
      }
      return newSet;
    });
  }, []);

  const isCollapsed = useCallback(
    fileId => {
      return collapsedFolders.has(fileId);
    },
    [collapsedFolders]
  );

  const value = {
    rootId,
    addFile,
    deleteFile,
    allFiles,
    currentFileId,
    setCurrentFileId,
    saveFile,
    toggleCollapse,
    isCollapsed,
  };

  return (
    <FilesExplorerContext.Provider value={value}>
      {children}
    </FilesExplorerContext.Provider>
  );
};
