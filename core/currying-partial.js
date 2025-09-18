/**
 * 柯里化和偏应用示例
 * 柯里化：将多参数函数转换为单参数函数序列
 * 偏应用：固定函数的一些参数，返回一个新函数
 */

// 基础柯里化实现
export const curry = (fn, arity = fn.length) => {
  return function curried(...args) {
    if (args.length >= arity) {
      return fn.apply(this, args);
    }
    return function(...nextArgs) {
      return curried.apply(this, args.concat(nextArgs));
    };
  };
};

// 自动柯里化装饰器
export const autoCurry = (fn) => {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn(...args);
    }
    return (...nextArgs) => curried(...args, ...nextArgs);
  };
};

// 偏应用实现
export const partial = (fn, ...presetArgs) => {
  return (...laterArgs) => fn(...presetArgs, ...laterArgs);
};

export const partialRight = (fn, ...presetArgs) => {
  return (...laterArgs) => fn(...laterArgs, ...presetArgs);
};

// 占位符偏应用
export const _ = Symbol('placeholder');

export const partialWith = (fn, ...args) => {
  return (...laterArgs) => {
    const finalArgs = [];
    let laterIndex = 0;
    
    for (let i = 0; i < args.length; i++) {
      if (args[i] === _) {
        finalArgs[i] = laterArgs[laterIndex++];
      } else {
        finalArgs[i] = args[i];
      }
    }
    
    // 添加剩余的参数
    while (laterIndex < laterArgs.length) {
      finalArgs.push(laterArgs[laterIndex++]);
    }
    
    return fn(...finalArgs);
  };
};

// 柯里化示例函数
export const add = curry((a, b) => a + b);
export const multiply = curry((a, b) => a * b);
export const subtract = curry((a, b) => a - b);
export const divide = curry((a, b) => a / b);

// 三参数函数
export const addThree = curry((a, b, c) => a + b + c);
export const clamp = curry((min, max, value) => 
  Math.min(Math.max(value, min), max)
);

// 字符串处理柯里化函数
export const replace = curry((searchValue, replaceValue, str) => 
  str.replace(searchValue, replaceValue)
);

export const split = curry((separator, str) => str.split(separator));

export const join = curry((separator, arr) => arr.join(separator));

export const startsWith = curry((prefix, str) => str.startsWith(prefix));

export const endsWith = curry((suffix, str) => str.endsWith(suffix));

// 数组处理柯里化函数
export const map = curry((fn, arr) => arr.map(fn));

export const filter = curry((predicate, arr) => arr.filter(predicate));

export const reduce = curry((fn, initial, arr) => arr.reduce(fn, initial));

export const find = curry((predicate, arr) => arr.find(predicate));

export const includes = curry((item, arr) => arr.includes(item));

export const slice = curry((start, end, arr) => arr.slice(start, end));

// 对象处理柯里化函数
export const prop = curry((key, obj) => obj[key]);

export const pick = curry((keys, obj) => 
  keys.reduce((result, key) => {
    if (key in obj) {
      result[key] = obj[key];
    }
    return result;
  }, {})
);

export const omit = curry((keys, obj) => {
  const keysSet = new Set(keys);
  return Object.keys(obj).reduce((result, key) => {
    if (!keysSet.has(key)) {
      result[key] = obj[key];
    }
    return result;
  }, {});
});

// 比较函数
export const equals = curry((a, b) => a === b);
export const greaterThan = curry((a, b) => b > a);
export const lessThan = curry((a, b) => b < a);
export const greaterThanOrEqual = curry((a, b) => b >= a);
export const lessThanOrEqual = curry((a, b) => b <= a);

// 逻辑函数
export const and = curry((a, b) => a && b);
export const or = curry((a, b) => a || b);
export const not = (a) => !a;

// 实用的柯里化组合
export const addOne = add(1);
export const double = multiply(2);
export const isEven = (n) => n % 2 === 0;
export const isPositive = greaterThan(0);

// 函数组合示例
export const processNumber = (n) => {
  const increment = add(1);
  const square = (x) => x * x;
  const toString = (x) => x.toString();
  
  return pipe(
    increment,
    square,
    toString
  )(n);
};

// 管道操作符模拟
export const pipe = (...fns) => (value) => 
  fns.reduce((acc, fn) => fn(acc), value);

export const compose = (...fns) => (value) => 
  fns.reduceRight((acc, fn) => fn(acc), value);

// 实际应用示例
export const createValidator = (rules) => {
  const validateField = curry((rule, value) => rule(value));
  return (data) => {
    return Object.keys(rules).reduce((errors, field) => {
      const rule = rules[field];
      const value = data[field];
      const isValid = validateField(rule, value);
      
      if (!isValid) {
        errors[field] = `${field} is invalid`;
      }
      
      return errors;
    }, {});
  };
};

// 验证规则
export const required = (value) => value != null && value !== '';
export const minLength = curry((min, value) => 
  typeof value === 'string' && value.length >= min
);
export const maxLength = curry((max, value) => 
  typeof value === 'string' && value.length <= max
);
export const isEmail = (value) => 
  typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// HTTP请求柯里化
export const request = curry((method, url, options = {}) => {
  return fetch(url, {
    method,
    ...options
  });
});

export const get = request('GET');
export const post = request('POST');
export const put = request('PUT');
export const del = request('DELETE');

// 数据处理管道
export const processUsers = pipe(
  filter(prop('active')),           // 筛选活跃用户
  map(pick(['id', 'name', 'email'])), // 选择特定字段
  map(user => ({
    ...user,
    displayName: `${user.name} (${user.email})`
  }))
);

// 事件处理柯里化
export const addEventListener = curry((event, handler, element) => {
  element.addEventListener(event, handler);
  return () => element.removeEventListener(event, handler);
});

export const onClick = addEventListener('click');
export const onSubmit = addEventListener('submit');
export const onChange = addEventListener('change');