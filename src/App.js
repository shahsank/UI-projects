import React, { useState } from 'react';
import './App.css';

// Practice Components
import TodoApp from './components/TodoApp';
import DataTable from './components/DataTable';
import ModalExample from './components/ModalExample';
import FormBuilder from './components/FormBuilder';
import NewsFeed from './components/NewsFeed';
import ECommerce from './components/ECommerce';
import { CartProvider } from './context/CartContext';
import DropdownMenu from './components/Dropdown';
import TextEditor from './components/TextEditor';
// Playground Components
import TodoPlayground from './playgrounds/TodoPlayground';
import FilesExplorer from './components/FileExplorer';
import { FilesExplorerProvider } from './context/FilesExplorerContext';
import Splitwise from './components/Splitwise';
import { SplitwiseProvider } from './context/SplitwiseContext';
import CarouselContainer from './components/CarouselContainer';

function App() {
  const [currentPractice, setCurrentPractice] = useState('todo');

  const practiceOptions = [
    { id: 'todo', name: 'Todo App with Advanced Features', component: TodoApp },
    {
      id: 'datatable',
      name: 'Data Table with Sorting/Pagination',
      component: DataTable,
    },
    {
      id: 'modal',
      name: 'Modal System with Backdrop',
      component: ModalExample,
    },
    { id: 'form', name: 'Dynamic Form Builder', component: FormBuilder },
    {
      id: 'newsfeed',
      name: 'News Feed with Image Support',
      component: NewsFeed,
    },
    { id: 'ecommerce', name: 'Ecommerce', component: ECommerce },
    { id: 'dropdown', name: 'Dropdown', component: DropdownMenu },
    { id: 'texteditor', name: 'Text Editor', component: TextEditor },
    { id: 'filesexplorer', name: 'File Explorer', component: FilesExplorer },
    { id: 'splitwise', name: 'Splitwise', component: Splitwise },
    { id: 'carousel', name: 'Carousel', component: CarouselContainer },
  ];

  const playgroundOptions = [
    {
      id: 'todo-playground',
      name: '🎮 Todo App Playground',
      component: TodoPlayground,
    },
  ];

  const allOptions = [...practiceOptions, ...playgroundOptions];

  const CurrentComponent =
    allOptions.find(option => option.id === currentPractice)?.component ||
    TodoApp;
  const isPlayground = playgroundOptions.some(
    option => option.id === currentPractice
  );

  return (
    <div className="App">
      <header className="App-header">
        <h1>Frontend Interview Prep - Machine Coding</h1>
        <p>SSE Level Practice Problems</p>
      </header>

      <nav className="practice-nav">
        <div className="nav-section">
          <h3>Practice Problems</h3>
          <div className="nav-buttons">
            {practiceOptions.map(option => (
              <button
                key={option.id}
                className={`nav-btn ${currentPractice === option.id ? 'active' : ''}`}
                onClick={() => setCurrentPractice(option.id)}
              >
                {option.name}
              </button>
            ))}
          </div>
        </div>

        <div className="nav-section">
          <h3>Interactive Playgrounds</h3>
          <div className="nav-buttons">
            {playgroundOptions.map(option => (
              <button
                key={option.id}
                className={`nav-btn playground ${currentPractice === option.id ? 'active' : ''}`}
                onClick={() => setCurrentPractice(option.id)}
              >
                {option.name}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="practice-area">
        {isPlayground && (
          <div className="playground-banner">
            <span>🎮 Interactive Playground - Build Step by Step!</span>
          </div>
        )}
        {currentPractice === 'ecommerce' ? (
          <CartProvider>
            <CurrentComponent />
          </CartProvider>
        ) : currentPractice === 'filesexplorer' ? (
          <FilesExplorerProvider>
            <CurrentComponent />
          </FilesExplorerProvider>
        ) : currentPractice === 'splitwise' ? (
          <SplitwiseProvider>
            <CurrentComponent />
          </SplitwiseProvider>
        ) : (
          <CurrentComponent />
        )}
      </main>
    </div>
  );
}

export default App;
