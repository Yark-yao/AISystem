/**
 * 高阶函数示例
 * 高阶函数是指：
 * 1. 接受一个或多个函数作为参数
 * 2. 返回一个函数作为结果
 * 3. 或两者兼具
 */

// ========== 基础高阶函数 ==========

// 1. 接受函数作为参数
export function repeat(n, fn) {
  for (let i = 0; i < n; i++) {
    fn(i);
  }
}

// 2. 返回函数
export function multiplier(factor) {
  return function(number) {
    return number * factor;
  };
}

// 3. 既接受函数又返回函数
export function unless(predicate, fn) {
  return function(value) {
    if (!predicate(value)) {
      return fn(value);
    }
    return value;
  };
}

// ========== 常用高阶函数实现 ==========

// map 的实现
export function map(array, fn) {
  const result = [];
  for (let i = 0; i < array.length; i++) {
    result.push(fn(array[i], i, array));
  }
  return result;
}

// filter 的实现
export function filter(array, predicate) {
  const result = [];
  for (let i = 0; i < array.length; i++) {
    if (predicate(array[i], i, array)) {
      result.push(array[i]);
    }
  }
  return result;
}

// reduce 的实现
export function reduce(array, fn, initial) {
  let accumulator = initial;
  const startIndex = initial === undefined ? 1 : 0;
  
  if (initial === undefined) {
    accumulator = array[0];
  }
  
  for (let i = startIndex; i < array.length; i++) {
    accumulator = fn(accumulator, array[i], i, array);
  }
  
  return accumulator;
}

// ========== 函数修饰器（装饰器） ==========

// 缓存函数结果（记忆化）
export function memoize(fn) {
  const cache = new Map();
  
  return function(...args) {
    const key = JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

// 限制函数执行次数
export function once(fn) {
  let called = false;
  let result;
  
  return function(...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

// 延迟执行（防抖）
export function debounce(fn, delay) {
  let timeoutId;
  
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

// 限制执行频率（节流）
export function throttle(fn, limit) {
  let inThrottle;
  
  return function(...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// 性能计时
export function timing(fn) {
  return function(...args) {
    const start = performance.now();
    const result = fn.apply(this, args);
    const end = performance.now();
    console.log(`${fn.name} took ${end - start}ms`);
    return result;
  };
}

// 错误处理
export function tryCatch(fn, errorHandler) {
  return function(...args) {
    try {
      return fn.apply(this, args);
    } catch (error) {
      return errorHandler(error);
    }
  };
}

// ========== 函数组合器 ==========

// 从右到左组合函数
export function compose(...fns) {
  return function(value) {
    return fns.reduceRight((acc, fn) => fn(acc), value);
  };
}

// 从左到右组合函数（管道）
export function pipe(...fns) {
  return function(value) {
    return fns.reduce((acc, fn) => fn(acc), value);
  };
}

// ========== 实用高阶函数 ==========

// 部分应用
export function partial(fn, ...presetArgs) {
  return function(...laterArgs) {
    return fn(...presetArgs, ...laterArgs);
  };
}

// 参数翻转
export function flip(fn) {
  return function(a, b, ...rest) {
    return fn(b, a, ...rest);
  };
}

// 函数柯里化（简单版本）
export function curry(fn) {
  const arity = fn.length;
  
  return function curried(...args) {
    if (args.length >= arity) {
      return fn.apply(this, args);
    }
    return function(...nextArgs) {
      return curried(...args, ...nextArgs);
    };
  };
}

// 条件执行
export function when(predicate, fn) {
  return function(value) {
    return predicate(value) ? fn(value) : value;
  };
}

// 分支执行
export function ifElse(predicate, onTrue, onFalse) {
  return function(value) {
    return predicate(value) ? onTrue(value) : onFalse(value);
  };
}

// ========== 数组操作的高阶函数 ==========

// 查找第一个满足条件的元素
export function find(array, predicate) {
  for (let i = 0; i < array.length; i++) {
    if (predicate(array[i], i, array)) {
      return array[i];
    }
  }
  return undefined;
}

// 检查是否所有元素都满足条件
export function every(array, predicate) {
  for (let i = 0; i < array.length; i++) {
    if (!predicate(array[i], i, array)) {
      return false;
    }
  }
  return true;
}

// 检查是否至少有一个元素满足条件
export function some(array, predicate) {
  for (let i = 0; i < array.length; i++) {
    if (predicate(array[i], i, array)) {
      return true;
    }
  }
  return false;
}

// 分组
export function groupBy(keyFn, array) {
  return array.reduce((groups, item) => {
    const key = keyFn(item);
    groups[key] = groups[key] || [];
    groups[key].push(item);
    return groups;
  }, {});
}

// 去重
export function uniqBy(array, keyFn) {
  const seen = new Set();
  return array.filter(item => {
    const key = keyFn(item);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

// ========== 实际应用示例 ==========

// 创建验证器
export function createValidator(rules) {
  return function validate(data) {
    const errors = {};
    
    Object.keys(rules).forEach(field => {
      const fieldRules = rules[field];
      const value = data[field];
      
      fieldRules.forEach(rule => {
        const error = rule(value, data);
        if (error) {
          errors[field] = errors[field] || [];
          errors[field].push(error);
        }
      });
    });
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };
}

// 验证规则示例
export const required = (message = 'This field is required') => 
  value => !value ? message : null;

export const minLength = (min, message) => 
  value => value && value.length < min 
    ? message || `Minimum length is ${min}` 
    : null;

export const maxLength = (max, message) => 
  value => value && value.length > max 
    ? message || `Maximum length is ${max}` 
    : null;

export const pattern = (regex, message = 'Invalid format') => 
  value => value && !regex.test(value) ? message : null;

// 创建中间件系统
export function createMiddleware() {
  const middlewares = [];
  
  const use = (fn) => {
    middlewares.push(fn);
  };
  
  const execute = async (context) => {
    let index = 0;
    
    const next = async () => {
      if (index >= middlewares.length) return;
      const middleware = middlewares[index++];
      await middleware(context, next);
    };
    
    await next();
    return context;
  };
  
  return { use, execute };
}