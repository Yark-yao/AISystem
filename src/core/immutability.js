/**
 * 不可变性示例
 * 不可变性的核心思想：
 * 1. 不直接修改数据，而是创建新的数据
 * 2. 保持数据的历史版本
 * 3. 使代码更可预测和易于调试
 */

// ========== 基本类型的不可变性 ==========
// 基本类型（string, number, boolean）本身就是不可变的
let x = 5;
let y = x; // y 获得 x 的值的副本
y = 10;    // 修改 y 不会影响 x
// x 仍然是 5

// ========== 对象的不可变操作 ==========

// ❌ 可变的方式 - 直接修改对象
function updateUserMutable(user, updates) {
  Object.assign(user, updates); // 修改原对象
  return user;
}

// ✅ 不可变的方式 - 创建新对象
export function updateUser(user, updates) {
  return { ...user, ...updates }; // 返回新对象
}

// 深层更新
export function updateNested(obj, path, value) {
  const keys = path.split('.');
  
  if (keys.length === 1) {
    return { ...obj, [keys[0]]: value };
  }
  
  const [head, ...tail] = keys;
  return {
    ...obj,
    [head]: updateNested(obj[head] || {}, tail.join('.'), value)
  };
}

// ========== 数组的不可变操作 ==========

// ❌ 可变的数组方法
// push, pop, shift, unshift, splice, sort, reverse

// ✅ 不可变的数组操作

// 添加元素
export const append = (array, item) => [...array, item];
export const prepend = (array, item) => [item, ...array];
export const insert = (array, index, item) => [
  ...array.slice(0, index),
  item,
  ...array.slice(index)
];

// 删除元素
export const remove = (array, index) => [
  ...array.slice(0, index),
  ...array.slice(index + 1)
];

export const removeFirst = (array) => array.slice(1);
export const removeLast = (array) => array.slice(0, -1);

// 更新元素
export const update = (array, index, value) => [
  ...array.slice(0, index),
  value,
  ...array.slice(index + 1)
];

export const updateWhere = (array, predicate, updater) =>
  array.map(item => predicate(item) ? updater(item) : item);

// 过滤和转换
export const filter = (array, predicate) => array.filter(predicate);
export const map = (array, mapper) => array.map(mapper);

// 排序（不改变原数组）
export const sort = (array, compareFn) => [...array].sort(compareFn);
export const sortBy = (array, key) => 
  [...array].sort((a, b) => a[key] > b[key] ? 1 : -1);

// ========== 复杂数据结构的不可变操作 ==========

// 不可变的 Set 操作
export class ImmutableSet {
  constructor(items = []) {
    this._items = new Set(items);
  }
  
  add(item) {
    if (this._items.has(item)) return this;
    return new ImmutableSet([...this._items, item]);
  }
  
  delete(item) {
    if (!this._items.has(item)) return this;
    const newItems = [...this._items].filter(i => i !== item);
    return new ImmutableSet(newItems);
  }
  
  has(item) {
    return this._items.has(item);
  }
  
  get size() {
    return this._items.size;
  }
  
  toArray() {
    return [...this._items];
  }
}

// 不可变的 Map 操作
export class ImmutableMap {
  constructor(entries = []) {
    this._map = new Map(entries);
  }
  
  set(key, value) {
    const newMap = new Map(this._map);
    newMap.set(key, value);
    return new ImmutableMap([...newMap]);
  }
  
  delete(key) {
    if (!this._map.has(key)) return this;
    const newMap = new Map(this._map);
    newMap.delete(key);
    return new ImmutableMap([...newMap]);
  }
  
  get(key) {
    return this._map.get(key);
  }
  
  has(key) {
    return this._map.has(key);
  }
  
  get size() {
    return this._map.size;
  }
  
  toObject() {
    return Object.fromEntries(this._map);
  }
}

// ========== 实用工具函数 ==========

// 深拷贝（简单实现）
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (obj instanceof Object) {
    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
}

// 冻结对象（使其真正不可变）
export function deepFreeze(obj) {
  Object.freeze(obj);
  
  Object.getOwnPropertyNames(obj).forEach(prop => {
    if (obj[prop] !== null && 
        (typeof obj[prop] === 'object' || typeof obj[prop] === 'function') && 
        !Object.isFrozen(obj[prop])) {
      deepFreeze(obj[prop]);
    }
  });
  
  return obj;
}

// ========== 实际应用示例 ==========

// 状态管理示例
export function createStore(initialState = {}) {
  let state = deepFreeze(initialState);
  const listeners = [];
  
  return {
    getState() {
      return state;
    },
    
    setState(updater) {
      const newState = typeof updater === 'function' 
        ? updater(state) 
        : updater;
      
      if (newState !== state) {
        state = deepFreeze(newState);
        listeners.forEach(listener => listener(state));
      }
    },
    
    subscribe(listener) {
      listeners.push(listener);
      return () => {
        const index = listeners.indexOf(listener);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      };
    }
  };
}

// 历史记录示例（利用不可变性）
export function createHistory() {
  let states = [];
  let currentIndex = -1;
  
  return {
    push(state) {
      // 删除当前位置之后的所有状态
      states = states.slice(0, currentIndex + 1);
      // 添加新状态
      states.push(deepFreeze(state));
      currentIndex++;
    },
    
    undo() {
      if (currentIndex > 0) {
        currentIndex--;
        return states[currentIndex];
      }
      return null;
    },
    
    redo() {
      if (currentIndex < states.length - 1) {
        currentIndex++;
        return states[currentIndex];
      }
      return null;
    },
    
    getCurrentState() {
      return states[currentIndex] || null;
    },
    
    getHistory() {
      return states.slice();
    }
  };
}