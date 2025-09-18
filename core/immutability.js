/**
 * 不可变性示例
 * 展示如何在JavaScript中实现不可变数据操作
 */

// 数组不可变操作
export const arrayOperations = {
  // 添加元素
  append: (arr, item) => [...arr, item],
  prepend: (arr, item) => [item, ...arr],
  
  // 移除元素
  removeAt: (arr, index) => [
    ...arr.slice(0, index),
    ...arr.slice(index + 1)
  ],
  
  removeFirst: (arr) => arr.slice(1),
  removeLast: (arr) => arr.slice(0, -1),
  
  // 更新元素
  updateAt: (arr, index, newValue) => [
    ...arr.slice(0, index),
    newValue,
    ...arr.slice(index + 1)
  ],
  
  // 插入元素
  insertAt: (arr, index, item) => [
    ...arr.slice(0, index),
    item,
    ...arr.slice(index)
  ]
};

// 对象不可变操作
export const objectOperations = {
  // 设置属性
  set: (obj, key, value) => ({
    ...obj,
    [key]: value
  }),
  
  // 删除属性
  unset: (obj, key) => {
    const { [key]: deleted, ...rest } = obj;
    return rest;
  },
  
  // 合并对象
  merge: (obj1, obj2) => ({
    ...obj1,
    ...obj2
  }),
  
  // 深度合并
  deepMerge: (obj1, obj2) => {
    const result = { ...obj1 };
    
    Object.keys(obj2).forEach(key => {
      if (obj2[key] && typeof obj2[key] === 'object' && !Array.isArray(obj2[key])) {
        result[key] = objectOperations.deepMerge(result[key] || {}, obj2[key]);
      } else {
        result[key] = obj2[key];
      }
    });
    
    return result;
  },
  
  // 更新嵌套属性
  setNested: (obj, path, value) => {
    const keys = path.split('.');
    const [head, ...tail] = keys;
    
    if (tail.length === 0) {
      return { ...obj, [head]: value };
    }
    
    return {
      ...obj,
      [head]: objectOperations.setNested(obj[head] || {}, tail.join('.'), value)
    };
  }
};

// 不可变数据结构类
export class ImmutableList {
  constructor(items = []) {
    this.items = [...items];
    Object.freeze(this.items);
    Object.freeze(this);
  }
  
  add(item) {
    return new ImmutableList([...this.items, item]);
  }
  
  remove(index) {
    return new ImmutableList(arrayOperations.removeAt(this.items, index));
  }
  
  update(index, item) {
    return new ImmutableList(arrayOperations.updateAt(this.items, index, item));
  }
  
  get(index) {
    return this.items[index];
  }
  
  size() {
    return this.items.length;
  }
  
  map(fn) {
    return new ImmutableList(this.items.map(fn));
  }
  
  filter(fn) {
    return new ImmutableList(this.items.filter(fn));
  }
  
  reduce(fn, initial) {
    return this.items.reduce(fn, initial);
  }
  
  toArray() {
    return [...this.items];
  }
}

export class ImmutableMap {
  constructor(obj = {}) {
    this.data = { ...obj };
    Object.freeze(this.data);
    Object.freeze(this);
  }
  
  set(key, value) {
    return new ImmutableMap({ ...this.data, [key]: value });
  }
  
  delete(key) {
    const { [key]: deleted, ...rest } = this.data;
    return new ImmutableMap(rest);
  }
  
  get(key) {
    return this.data[key];
  }
  
  has(key) {
    return key in this.data;
  }
  
  keys() {
    return Object.keys(this.data);
  }
  
  values() {
    return Object.values(this.data);
  }
  
  entries() {
    return Object.entries(this.data);
  }
  
  merge(other) {
    const otherData = other instanceof ImmutableMap ? other.data : other;
    return new ImmutableMap({ ...this.data, ...otherData });
  }
  
  toObject() {
    return { ...this.data };
  }
}

// 不可变状态管理示例
export const createStore = (initialState = {}) => {
  let state = new ImmutableMap(initialState);
  const listeners = [];
  
  return {
    getState: () => state,
    
    setState: (newState) => {
      const prevState = state;
      state = typeof newState === 'function' 
        ? new ImmutableMap(newState(state.toObject()))
        : new ImmutableMap(newState);
      
      listeners.forEach(listener => listener(state, prevState));
      return state;
    },
    
    updateState: (key, value) => {
      const prevState = state;
      state = state.set(key, value);
      listeners.forEach(listener => listener(state, prevState));
      return state;
    },
    
    subscribe: (listener) => {
      listeners.push(listener);
      return () => {
        const index = listeners.indexOf(listener);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      };
    }
  };
};