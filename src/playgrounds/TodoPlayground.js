import React, { useState, useEffect, useMemo, useCallback } from 'react';
import './Playground.css';

const TodoPlayground = () => {
  const [currentLevel, setCurrentLevel] = useState('p0');
  const [showSolution, setShowSolution] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [completedLevels, setCompletedLevels] = useState([]);

  // todo app

  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');

  const addTodo = useCallback(() => {
    if (newTodo.trim()) {
      setTodos([...todos, { task: newTodo, completed: false, id: Date.now() }]);
      setNewTodo('');
    }
  }, [newTodo]);

  const levels = {
    p0: {
      title: 'P0: Basic Todo List',
      description:
        'Create a simple todo list with add and display functionality',
      requirements: [
        'Add a text input for new todos',
        'Add a button to add todos',
        'Display the list of todos',
        'Basic styling',
      ],
      hints: [
        'Start with useState to manage todos array',
        'Use map() to render the list',
        'Handle form submission or button click',
      ],
      solution: `// P0 Solution
const [todos, setTodos] = useState([]);
const [inputValue, setInputValue] = useState('');

const addTodo = () => {
  if (inputValue.trim()) {
    setTodos([...todos, inputValue.trim()]);
    setInputValue('');
  }
};

return (
  <div>
    <input 
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      placeholder="Enter todo"
    />
    <button onClick={addTodo}>Add Todo</button>
    <ul>
      {todos.map((todo, index) => (
        <li key={index}>{todo}</li>
      ))}
    </ul>
  </div>
);`,
    },
    p1: {
      title: 'P1: Todo with Delete & Toggle',
      description: 'Add delete functionality and completion toggle',
      requirements: [
        'Add delete button for each todo',
        'Add checkbox to mark todos as complete',
        'Show completed todos with strikethrough',
        'Handle todo state properly',
      ],
      hints: [
        'Use objects instead of strings for todos: {id, text, completed}',
        'Use filter() for delete, map() for toggle',
        'Add conditional styling for completed todos',
      ],
      solution: `// P1 Solution
const [todos, setTodos] = useState([]);
const [inputValue, setInputValue] = useState('');

const addTodo = () => {
  if (inputValue.trim()) {
    setTodos([...todos, {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false
    }]);
    setInputValue('');
  }
};

const toggleTodo = (id) => {
  setTodos(todos.map(todo => 
    todo.id === id ? {...todo, completed: !todo.completed} : todo
  ));
};

const deleteTodo = (id) => {
  setTodos(todos.filter(todo => todo.id !== id));
};

return (
  <div>
    <input 
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      placeholder="Enter todo"
    />
    <button onClick={addTodo}>Add Todo</button>
    <ul>
      {todos.map(todo => (
        <li key={todo.id} style={{textDecoration: todo.completed ? 'line-through' : 'none'}}>
          <input 
            type="checkbox" 
            checked={todo.completed}
            onChange={() => toggleTodo(todo.id)}
          />
          {todo.text}
          <button onClick={() => deleteTodo(todo.id)}>Delete</button>
        </li>
      ))}
    </ul>
  </div>
);`,
    },
    p2: {
      title: 'P2: Advanced Features',
      description: 'Add filtering, editing, and persistence',
      requirements: [
        'Add filter buttons (All, Active, Completed)',
        'Add inline editing for todos',
        'Save todos to localStorage',
        'Add keyboard shortcuts (Enter to add, Escape to cancel edit)',
      ],
      hints: [
        'Use useEffect for localStorage',
        'Add editing state: {editingId, editValue}',
        'Use useMemo for filtered todos',
        'Handle keyboard events with onKeyPress',
      ],
      solution: `// P2 Solution
const [todos, setTodos] = useState([]);
const [inputValue, setInputValue] = useState('');
const [filter, setFilter] = useState('all');
const [editingId, setEditingId] = useState(null);
const [editValue, setEditValue] = useState('');

// Load from localStorage
useEffect(() => {
  const saved = localStorage.getItem('todos');
  if (saved) setTodos(JSON.parse(saved));
}, []);

// Save to localStorage
useEffect(() => {
  localStorage.setItem('todos', JSON.stringify(todos));
}, [todos]);

const addTodo = () => {
  if (inputValue.trim()) {
    setTodos([...todos, {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false
    }]);
    setInputValue('');
  }
};

const toggleTodo = (id) => {
  setTodos(todos.map(todo => 
    todo.id === id ? {...todo, completed: !todo.completed} : todo
  ));
};

const deleteTodo = (id) => {
  setTodos(todos.filter(todo => todo.id !== id));
};

const startEdit = (todo) => {
  setEditingId(todo.id);
  setEditValue(todo.text);
};

const saveEdit = () => {
  if (editValue.trim()) {
    setTodos(todos.map(todo => 
      todo.id === editingId ? {...todo, text: editValue.trim()} : todo
    ));
    setEditingId(null);
    setEditValue('');
  }
};

const filteredTodos = useMemo(() => {
  switch (filter) {
    case 'active': return todos.filter(todo => !todo.completed);
    case 'completed': return todos.filter(todo => todo.completed);
    default: return todos;
  }
}, [todos, filter]);

return (
  <div>
    <input 
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      onKeyPress={(e) => e.key === 'Enter' && addTodo()}
      placeholder="Enter todo (Press Enter)"
    />
    <button onClick={addTodo}>Add Todo</button>
    
    <div>
      <button onClick={() => setFilter('all')}>All</button>
      <button onClick={() => setFilter('active')}>Active</button>
      <button onClick={() => setFilter('completed')}>Completed</button>
    </div>
    
    <ul>
      {filteredTodos.map(todo => (
        <li key={todo.id}>
          <input 
            type="checkbox" 
            checked={todo.completed}
            onChange={() => toggleTodo(todo.id)}
          />
          {editingId === todo.id ? (
            <input
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && saveEdit()}
              onBlur={saveEdit}
              autoFocus
            />
          ) : (
            <span 
              style={{textDecoration: todo.completed ? 'line-through' : 'none'}}
              onDoubleClick={() => startEdit(todo)}
            >
              {todo.text}
            </span>
          )}
          <button onClick={() => deleteTodo(todo.id)}>Delete</button>
        </li>
      ))}
    </ul>
  </div>
);`,
    },
  };

  const currentLevelData = levels[currentLevel];

  const checkProgress = () => {
    // This would be a more sophisticated check in a real implementation
    const progress = Math.random() > 0.5; // Simulated progress check
    if (progress && !completedLevels.includes(currentLevel)) {
      setCompletedLevels([...completedLevels, currentLevel]);
      setFeedback("�� Great job! You've completed this level!");
    } else {
      setFeedback('Keep working on the requirements!');
    }
  };

  return (
    <div className="playground">
      <div className="playground-header">
        <h2>Todo App Playground</h2>
        <p>Build a todo app step by step with interview-style guidance</p>
      </div>

      <div className="todoo-app mb-10">
        <input
          className="todoo-input"
          type="text"
          placeholder="Add a todo"
          value={newTodo}
          onChange={e => setNewTodo(e.target.value)}
        />
        <div onClick={addTodo}>Add</div>
      </div>

      {todos.length > 0 &&
        todos.map(todo => {
          return (
            <div className="todoo-item" key={todo.id}>
              {todo.task}
            </div>
          );
        })}

      <div className="level-selector">
        {Object.keys(levels).map(level => (
          <button
            key={level}
            className={`level-btn ${currentLevel === level ? 'active' : ''} ${completedLevels.includes(level) ? 'completed' : ''}`}
            onClick={() => setCurrentLevel(level)}
          >
            {levels[level].title}
            {completedLevels.includes(level) && (
              <span className="checkmark">✓</span>
            )}
          </button>
        ))}
      </div>

      <div className="playground-content">
        <div className="requirements-panel">
          <h3>�� Requirements</h3>
          <p className="level-description">{currentLevelData.description}</p>
          <ul className="requirements-list">
            {currentLevelData.requirements.map((req, index) => (
              <li key={index}>{req}</li>
            ))}
          </ul>

          <div className="hints-section">
            <h4>💡 Hints</h4>
            <ul className="hints-list">
              {currentLevelData.hints.map((hint, index) => (
                <li key={index}>{hint}</li>
              ))}
            </ul>
          </div>

          <div className="action-buttons">
            <button className="btn btn-primary" onClick={checkProgress}>
              Check Progress
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setShowSolution(!showSolution)}
            >
              {showSolution ? 'Hide' : 'Show'} Solution
            </button>
          </div>

          {feedback && (
            <div className="feedback">
              <p>{feedback}</p>
            </div>
          )}
        </div>

        {showSolution && (
          <div className="solution-panel">
            <h3>🎯 Solution</h3>
            <pre className="solution-code">
              <code>{currentLevelData.solution}</code>
            </pre>
          </div>
        )}
      </div>

      <div className="interview-tips">
        <h3>�� Interview Tips</h3>
        <div className="tips-content">
          <div className="tip">
            <h4>P0 Level (Basic)</h4>
            <ul>
              <li>Start with the simplest working version</li>
              <li>Focus on core functionality first</li>
              <li>Don't worry about styling initially</li>
              <li>Explain your approach as you code</li>
            </ul>
          </div>
          <div className="tip">
            <h4>P1 Level (Intermediate)</h4>
            <ul>
              <li>Think about data structure (objects vs strings)</li>
              <li>Consider state management patterns</li>
              <li>Handle edge cases (empty input, etc.)</li>
              <li>Discuss trade-offs in your approach</li>
            </ul>
          </div>
          <div className="tip">
            <h4>P2 Level (Advanced)</h4>
            <ul>
              <li>Optimize for performance (useMemo, useCallback)</li>
              <li>Add persistence and real-world features</li>
              <li>Consider accessibility and UX</li>
              <li>Discuss scalability and maintainability</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodoPlayground;
