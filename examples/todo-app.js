/**
 * 函数式Todo应用示例
 * 展示如何使用函数式编程概念构建实际应用
 */

import { pipe, compose, map, filter, reduce } from '../core/higher-order-functions.js';
import { curry } from '../core/currying-partial.js';
import { Maybe, Either, List } from '../core/functors-monads.js';
import { ImmutableList, createStore } from '../core/immutability.js';

// Todo数据类型
export class Todo {
  constructor(id, text, completed = false, createdAt = new Date()) {
    this.id = id;
    this.text = text;
    this.completed = completed;
    this.createdAt = createdAt;
    Object.freeze(this);
  }
  
  static create(text) {
    return new Todo(Date.now(), text);
  }
  
  toggle() {
    return new Todo(this.id, this.text, !this.completed, this.createdAt);
  }
  
  updateText(newText) {
    return new Todo(this.id, newText, this.completed, this.createdAt);
  }
}

// Todo操作函数
export const todoOperations = {
  // 创建todo
  create: (text) => Todo.create(text),
  
  // 切换完成状态
  toggle: curry((id, todos) => 
    todos.map(todo => todo.id === id ? todo.toggle() : todo)
  ),
  
  // 更新文本
  updateText: curry((id, newText, todos) =>
    todos.map(todo => todo.id === id ? todo.updateText(newText) : todo)
  ),
  
  // 删除todo
  remove: curry((id, todos) => 
    todos.filter(todo => todo.id !== id)
  ),
  
  // 添加todo
  add: curry((todo, todos) => [...todos, todo]),
  
  // 筛选器
  filterCompleted: filter(todo => todo.completed),
  filterActive: filter(todo => !todo.completed),
  filterAll: (todos) => todos,
  
  // 统计
  countCompleted: pipe(
    filter(todo => todo.completed),
    todos => todos.length
  ),
  
  countActive: pipe(
    filter(todo => !todo.completed),
    todos => todos.length
  ),
  
  // 排序
  sortByCreated: (todos) => 
    [...todos].sort((a, b) => a.createdAt - b.createdAt),
  
  sortByText: (todos) =>
    [...todos].sort((a, b) => a.text.localeCompare(b.text))
};

// 验证函数
export const validators = {
  isValidTodoText: (text) => 
    typeof text === 'string' && text.trim().length > 0,
  
  isValidTodo: (todo) => 
    todo instanceof Todo && validators.isValidTodoText(todo.text)
};

// 安全操作 - 使用Maybe处理可能失败的操作
export const safeTodoOperations = {
  createTodo: (text) => 
    validators.isValidTodoText(text) 
      ? Maybe.some(Todo.create(text))
      : Maybe.none(),
  
  findTodo: curry((id, todos) => {
    const todo = todos.find(t => t.id === id);
    return todo ? Maybe.some(todo) : Maybe.none();
  }),
  
  updateTodo: curry((id, updater, todos) =>
    safeTodoOperations.findTodo(id, todos)
      .map(todo => {
        const updated = updater(todo);
        return validators.isValidTodo(updated) ? updated : todo;
      })
      .map(updatedTodo => 
        todos.map(todo => todo.id === id ? updatedTodo : todo)
      )
  )
};

// Todo应用状态管理
export const createTodoStore = (initialTodos = []) => {
  const store = createStore({
    todos: initialTodos,
    filter: 'all', // 'all', 'active', 'completed'
    editingId: null
  });
  
  const actions = {
    // 添加todo
    addTodo: (text) => {
      const todoMaybe = safeTodoOperations.createTodo(text);
      todoMaybe.map(todo => {
        store.setState(state => ({
          ...state,
          todos: todoOperations.add(todo)(state.todos)
        }));
      });
      return todoMaybe;
    },
    
    // 切换todo状态
    toggleTodo: (id) => {
      store.setState(state => ({
        ...state,
        todos: todoOperations.toggle(id)(state.todos)
      }));
    },
    
    // 删除todo
    removeTodo: (id) => {
      store.setState(state => ({
        ...state,
        todos: todoOperations.remove(id)(state.todos)
      }));
    },
    
    // 更新todo文本
    updateTodoText: (id, newText) => {
      if (!validators.isValidTodoText(newText)) {
        return Either.left('Invalid todo text');
      }
      
      store.setState(state => ({
        ...state,
        todos: todoOperations.updateText(id)(newText)(state.todos)
      }));
      
      return Either.right('Todo updated successfully');
    },
    
    // 设置过滤器
    setFilter: (filter) => {
      store.setState(state => ({ ...state, filter }));
    },
    
    // 设置编辑状态
    setEditing: (id) => {
      store.setState(state => ({ ...state, editingId: id }));
    },
    
    // 清除已完成的todos
    clearCompleted: () => {
      store.setState(state => ({
        ...state,
        todos: todoOperations.filterActive(state.todos)
      }));
    },
    
    // 切换所有todos状态
    toggleAll: () => {
      store.setState(state => {
        const allCompleted = state.todos.every(todo => todo.completed);
        return {
          ...state,
          todos: state.todos.map(todo => 
            new Todo(todo.id, todo.text, !allCompleted, todo.createdAt)
          )
        };
      });
    }
  };
  
  // 选择器
  const selectors = {
    getTodos: () => store.getState().toObject().todos,
    
    getFilteredTodos: () => {
      const state = store.getState().toObject();
      const { todos, filter } = state;
      
      switch (filter) {
        case 'active':
          return todoOperations.filterActive(todos);
        case 'completed':
          return todoOperations.filterCompleted(todos);
        default:
          return todos;
      }
    },
    
    getStats: () => {
      const todos = selectors.getTodos();
      return {
        total: todos.length,
        active: todoOperations.countActive(todos),
        completed: todoOperations.countCompleted(todos)
      };
    },
    
    getFilter: () => store.getState().toObject().filter,
    getEditingId: () => store.getState().toObject().editingId
  };
  
  return {
    ...actions,
    ...selectors,
    subscribe: store.subscribe,
    getState: store.getState
  };
};

// 副作用处理 - 本地存储
export const createTodoEffects = (todoStore) => {
  const STORAGE_KEY = 'functional-todos';
  
  // 保存到本地存储
  const saveTodos = (todos) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
      return Either.right('Todos saved successfully');
    } catch (error) {
      return Either.left(`Failed to save todos: ${error.message}`);
    }
  };
  
  // 从本地存储加载
  const loadTodos = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return Either.right([]);
      
      const parsed = JSON.parse(stored);
      const todos = parsed.map(data => 
        new Todo(data.id, data.text, data.completed, new Date(data.createdAt))
      );
      
      return Either.right(todos);
    } catch (error) {
      return Either.left(`Failed to load todos: ${error.message}`);
    }
  };
  
  // 自动保存订阅
  const setupAutoSave = () => {
    return todoStore.subscribe((newState) => {
      const todos = newState.toObject().todos;
      saveTodos(todos);
    });
  };
  
  return {
    saveTodos,
    loadTodos,
    setupAutoSave
  };
};

// 使用示例
export const createTodoApp = () => {
  // 创建store
  const todoStore = createTodoStore([]);
  const effects = createTodoEffects(todoStore);
  
  // 加载初始数据
  effects.loadTodos().fold(
    error => console.error('Failed to load todos:', error),
    todos => {
      todos.forEach(todo => todoStore.addTodo(todo.text));
    }
  );
  
  // 设置自动保存
  const unsubscribe = effects.setupAutoSave();
  
  // 返回应用接口
  return {
    ...todoStore,
    effects,
    destroy: unsubscribe
  };
};

// 函数式视图渲染器（简化版）
export const renderTodos = (todos, filter) => {
  const filteredTodos = (() => {
    switch (filter) {
      case 'active': return todoOperations.filterActive(todos);
      case 'completed': return todoOperations.filterCompleted(todos);
      default: return todos;
    }
  })();
  
  return {
    todos: filteredTodos.map(todo => ({
      id: todo.id,
      text: todo.text,
      completed: todo.completed,
      createdAt: todo.createdAt.toISOString()
    })),
    stats: {
      total: todos.length,
      active: todoOperations.countActive(todos),
      completed: todoOperations.countCompleted(todos)
    }
  };
};

// 导出主要API
export default {
  Todo,
  todoOperations,
  safeTodoOperations,
  validators,
  createTodoStore,
  createTodoEffects,
  createTodoApp,
  renderTodos
};