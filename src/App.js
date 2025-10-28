import React, { useState, useEffect } from 'react';
import {  Trash2, Edit2, Plus, Circle, CheckCircle2 } from 'lucide-react';

const TodoApp = () => {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (inputValue.trim() === '') return;
    
    const newTask = {
      id: Date.now(),
      text: inputValue,
      completed: false,
      timestamp: new Date().toISOString()
    };
    
    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleComplete = (id) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const startEdit = (id, text) => {
    setEditingId(id);
    setEditingText(text);
  };

  const saveEdit = (id) => {
    if (editingText.trim() === '') return;
    
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, text: editingText } : task
    ));
    setEditingId(null);
    setEditingText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString();
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const stats = {
    total: tasks.length,
    active: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>YOU CAN DO IT</h1>
          <p style={styles.subtitle}>Stay organized, stay productive</p>
        </div>

        <div style={styles.inputContainer}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTask()}
            placeholder="What needs to be done?"
            style={styles.input}
          />
          <button onClick={addTask} style={styles.addButton}>
            <Plus size={20} />
          </button>
        </div>

        <div style={styles.filterContainer}>
          <button
            onClick={() => setFilter('all')}
            style={{
              ...styles.filterButton,
              ...(filter === 'all' ? styles.filterButtonActive : {})
            }}
          >
            All <span style={styles.badge}>{stats.total}</span>
          </button>
          <button
            onClick={() => setFilter('active')}
            style={{
              ...styles.filterButton,
              ...(filter === 'active' ? styles.filterButtonActive : {})
            }}
          >
            Active <span style={styles.badge}>{stats.active}</span>
          </button>
          <button
            onClick={() => setFilter('completed')}
            style={{
              ...styles.filterButton,
              ...(filter === 'completed' ? styles.filterButtonActive : {})
            }}
          >
            Completed <span style={styles.badge}>{stats.completed}</span>
          </button>
        </div>

        <div style={styles.taskList}>
          {filteredTasks.length === 0 ? (
            <div style={styles.emptyState}>
              <Circle size={48} strokeWidth={1.5} style={styles.emptyIcon} />
              <p style={styles.emptyText}>
                {filter === 'completed' ? 'No completed tasks yet' : 
                 filter === 'active' ? 'No active tasks' : 
                 'No tasks yet. Add one above!'}
              </p>
            </div>
          ) : (
            filteredTasks.map((task, index) => (
              <div
                key={task.id}
                style={{
                  ...styles.taskItem,
                  animationDelay: `${index * 0.05}s`
                }}
              >
                <button
                  onClick={() => toggleComplete(task.id)}
                  style={styles.checkButton}
                >
                  {task.completed ? (
                    <CheckCircle2 size={22} style={styles.checkedIcon} />
                  ) : (
                    <Circle size={22} style={styles.uncheckedIcon} />
                  )}
                </button>

                <div style={styles.taskContent}>
                  {editingId === task.id ? (
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') saveEdit(task.id);
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      onBlur={() => saveEdit(task.id)}
                      autoFocus
                      style={styles.editInput}
                    />
                  ) : (
                    <>
                      <p style={{
                        ...styles.taskText,
                        ...(task.completed ? styles.taskTextCompleted : {})
                      }}>
                        {task.text}
                      </p>
                      <span style={styles.timestamp}>
                        {formatTimestamp(task.timestamp)}
                      </span>
                    </>
                  )}
                </div>

                <div style={styles.actions}>
                  {!task.completed && editingId !== task.id && (
                    <button
                      onClick={() => startEdit(task.id, task.text)}
                      style={styles.actionButton}
                    >
                      <Edit2 size={16} />
                    </button>
                  )}
                  <button
                    onClick={() => deleteTask(task.id)}
                    style={{...styles.actionButton, ...styles.deleteButton}}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '40px 20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  },
  card: {
    maxWidth: '700px',
    margin: '0 auto',
    background: 'white',
    borderRadius: '24px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    animation: 'slideUp 0.5s ease-out'
  },
  header: {
    marginBottom: '32px',
    textAlign: 'center'
  },
  title: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#1a1a1a',
    margin: '0 0 8px 0',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text'
  },
  subtitle: {
    fontSize: '16px',
    color: '#666',
    margin: 0
  },
  inputContainer: {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px'
  },
  input: {
    flex: 1,
    padding: '16px 20px',
    fontSize: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    outline: 'none',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit'
  },
  addButton: {
    padding: '16px 24px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
    fontWeight: '600'
  },
  filterContainer: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    padding: '4px',
    background: '#f3f4f6',
    borderRadius: '12px'
  },
  filterButton: {
    flex: 1,
    padding: '12px 16px',
    border: 'none',
    background: 'transparent',
    color: '#666',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  filterButtonActive: {
    background: 'white',
    color: '#667eea',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
  },
  badge: {
    background: '#e5e7eb',
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: '700'
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  taskItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    background: '#f9fafb',
    borderRadius: '12px',
    transition: 'all 0.3s ease',
    animation: 'fadeIn 0.5s ease-out forwards',
    opacity: 0
  },
  checkButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.2s ease'
  },
  checkedIcon: {
    color: '#10b981',
    transition: 'all 0.3s ease'
  },
  uncheckedIcon: {
    color: '#9ca3af',
    transition: 'all 0.3s ease'
  },
  taskContent: {
    flex: 1,
    minWidth: 0
  },
  taskText: {
    margin: '0 0 4px 0',
    fontSize: '16px',
    color: '#1a1a1a',
    lineHeight: '1.5',
    transition: 'all 0.3s ease',
    wordBreak: 'break-word'
  },
  taskTextCompleted: {
    textDecoration: 'line-through',
    color: '#9ca3af',
    opacity: 0.6
  },
  timestamp: {
    fontSize: '12px',
    color: '#9ca3af'
  },
  actions: {
    display: 'flex',
    gap: '8px',
    opacity: 0.7,
    transition: 'opacity 0.3s ease'
  },
  actionButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#6b7280',
    transition: 'all 0.2s ease'
  },
  deleteButton: {
    color: '#ef4444'
  },
  editInput: {
    width: '100%',
    padding: '8px 12px',
    fontSize: '16px',
    border: '2px solid #667eea',
    borderRadius: '8px',
    outline: 'none',
    fontFamily: 'inherit'
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#9ca3af'
  },
  emptyIcon: {
    margin: '0 auto 16px',
    opacity: 0.3
  },
  emptyText: {
    fontSize: '16px',
    margin: 0
  }
};

const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateX(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  input:focus {
    border-color: #667eea !important;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
  }

  button:hover {
    transform: translateY(-2px);
  }

  button:active {
    transform: translateY(0);
  }

  div[style*="taskItem"]:hover {
    background: #f3f4f6 !important;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  div[style*="taskItem"]:hover div[style*="actions"] {
    opacity: 1 !important;
  }

  button[style*="addButton"]:hover {
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
  }

  button[style*="actionButton"]:hover {
    background: #e5e7eb !important;
    transform: scale(1.1);
  }

  button[style*="deleteButton"]:hover {
    background: #fee2e2 !important;
  }

  button[style*="checkButton"]:hover {
    transform: scale(1.1);
  }
`;
document.head.appendChild(styleSheet);

export default TodoApp;