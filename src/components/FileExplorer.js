import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useFilesExplorer } from '../context/FilesExplorerContext';
import './FilesExplorer.scss';

const FileExplorer = () => {
    const {
        rootId,
        allFiles,
        addFile,
        deleteFile,
        currentFileId,
        setCurrentFileId,
        saveFile,
        isCollapsed,
        toggleCollapse,
    } = useFilesExplorer();
    const [name, setName] = useState('');
    const [type, setType] = useState('file');
    const [showInputBox, setShowInputBox] = useState(false);
    const [text, setText] = useState('');

    const FILE_TYPES = useMemo(
        () => ({
            FILE: 'file',
            FOLDER: 'folder',
        }),
        []
    );

    useEffect(() => {
        window.addEventListener('click', handleClickOutside)

        return () => {
            window.removeEventListener('click', handleClickOutside)
        }
    }, [])

    const handleClickOutside = (event) => {
        const container = event.target.closest('.file-explorer-item-container')
        if (!container) {
            setShowInputBox(false);
            console.log('clicked outside')
            return;
        }
        console.log('clicked inside')
    }

    const DEFAULT_NAMES = useMemo(
        () => ({
            [FILE_TYPES.FILE]: 'Untitled.txt',
            [FILE_TYPES.FOLDER]: 'Untitled Folder',
        }),
        [FILE_TYPES]
    );

    useEffect(() => {
        if (allFiles[currentFileId].type === FILE_TYPES.FILE) {
            setText(allFiles[currentFileId].content);
        } else {
            setText('');
        }
    }, [currentFileId]);

    const configureFile = useCallback((type, event) => {
        event.stopPropagation();
        setType(type);
        setShowInputBox(true);
    }, []);

    const addNewFile = useCallback(() => {
        const fileId =
            allFiles[currentFileId].type === FILE_TYPES.FILE
                ? allFiles[currentFileId].parent
                : currentFileId;
        console.log(name);
        addFile(
            name ||
            (type === FILE_TYPES.FILE
                ? DEFAULT_NAMES[FILE_TYPES.FILE]
                : DEFAULT_NAMES[FILE_TYPES.FOLDER]),
            fileId,
            type
        );
        setShowInputBox(false);
        setName('');
    }, [allFiles, currentFileId, name, type, addFile, FILE_TYPES, DEFAULT_NAMES]);

    const changeCurrentFile = useCallback(
        (fileId, e) => {
            e.stopPropagation();
            setCurrentFileId(fileId);
            console.log(fileId);
        },
        [allFiles, FILE_TYPES, setCurrentFileId]
    );

    const shouldShowInputBox = useCallback(
        file => {
            if (!showInputBox) return false;

            console.log(file.id, currentFileId, 'file')
            if (file.id === currentFileId && file.type === FILE_TYPES.FOLDER) {
                return true;
            }

            if (
                file.type === FILE_TYPES.FOLDER &&
                allFiles[currentFileId]?.parent === file.id &&
                allFiles[currentFileId].type !== FILE_TYPES.FOLDER
            ) {
                return true;
            }

            return false;
        },
        [showInputBox, currentFileId, allFiles, FILE_TYPES]
    );

    const renderFileTree = useCallback(
        fileId => {
            const file = allFiles[fileId];
            if (!file) return null;
            const collapsed = isCollapsed(fileId);
            return (
                <div
                    className="file-explorer-item-container"
                    key={file.id}
                    onClick={e => {
                        changeCurrentFile(file.id, e);
                    }}
                >
                    <div className="file-explorer-item">
                        {file.type === 'folder' && (
                            <button
                                className={`collapse-btn ${collapsed ? 'collapsed' : 'expanded'}`}
                                onClick={e => {
                                    e.stopPropagation();
                                    toggleCollapse(file.id);
                                }}
                            >
                                {collapsed ? '▶' : '▼'}
                            </button>
                        )}
                        <span>{file.name}</span>
                        {file.name === 'Root' && (
                            <>
                                <div
                                    className="add-file-btn file-btn"
                                    onClick={event => configureFile(FILE_TYPES.FILE, event)}
                                >
                                    + file{' '}
                                </div>
                                <div
                                    className="add-folder-btn file-btn"
                                    onClick={event => configureFile(FILE_TYPES.FOLDER, event)}
                                >
                                    + folder
                                </div>
                            </>
                        )}
                        {file.name !== 'Root' && (
                            <div
                                className="delete-btn file-btn"
                                onClick={event => {
                                    event.stopPropagation();
                                    deleteFile(file);
                                }}
                            >
                                Delete
                            </div>
                        )}
                    </div>
                    {showInputBox && shouldShowInputBox(file) && (
                        <div className="explorer-input-box">
                            <input
                                type="text"
                                value={name}
                                onChange={e => {
                                    setName(e.target.value);
                                }}
                                onKeyDown={e => {
                                    if (e.key === 'Enter') {
                                        addNewFile();
                                    }
                                    if (e.key === 'Escape') {
                                        setShowInputBox(false);
                                    }
                                }}
                                onClick={e => e.stopPropagation()}
                                autoFocus
                            />
                        </div>
                    )}
                    <div>
                        {!collapsed &&
                            file.children &&
                            file.children.map(child => renderFileTree(child))}
                    </div>
                </div>
            );
        },
        [
            allFiles,
            changeCurrentFile,
            shouldShowInputBox,
            addNewFile,
            deleteFile,
            showInputBox,
            name,
            FILE_TYPES,
            isCollapsed,
            toggleCollapse,
        ]
    );

    return (
        <div>
            <div className="files-explorer-header">
                <h1>File Explorer</h1>
            </div>
            <div className="file-explorer">
                <div className="files-explorer-list">{renderFileTree(rootId)}</div>
                <div className="filePreview">
                    <div
                        className="save-changes-btn"
                        onClick={() => saveFile(currentFileId, text)}
                    >
                        Save changes
                    </div>
                    <textarea
                        value={text}
                        onChange={e => {
                            setText(e.target.value);
                        }}
                        disabled={allFiles[currentFileId].type === FILE_TYPES.FOLDER}
                        autoFocus
                    ></textarea>
                </div>
            </div>
        </div>
    );
};

export default FileExplorer;
