/**
 * 函子(Functors)和单子(Monads)实现
 * 函子：实现了map方法的数据结构
 * 单子：实现了flatMap/chain方法的函子
 */

// Maybe函子 - 处理可能为空的值
export class Maybe {
  constructor(value) {
    this.value = value;
  }
  
  static of(value) {
    return new Maybe(value);
  }
  
  static none() {
    return new Maybe(null);
  }
  
  static some(value) {
    return new Maybe(value);
  }
  
  isNone() {
    return this.value === null || this.value === undefined;
  }
  
  isSome() {
    return !this.isNone();
  }
  
  map(fn) {
    return this.isNone() ? this : Maybe.of(fn(this.value));
  }
  
  flatMap(fn) {
    return this.isNone() ? this : fn(this.value);
  }
  
  chain(fn) {
    return this.flatMap(fn);
  }
  
  filter(predicate) {
    return this.isNone() || !predicate(this.value) 
      ? Maybe.none() 
      : this;
  }
  
  getOrElse(defaultValue) {
    return this.isNone() ? defaultValue : this.value;
  }
  
  orElse(alternative) {
    return this.isNone() ? alternative : this;
  }
  
  fold(onNone, onSome) {
    return this.isNone() ? onNone() : onSome(this.value);
  }
  
  toString() {
    return this.isNone() ? 'Maybe.None' : `Maybe.Some(${this.value})`;
  }
}

// Either函子 - 处理可能失败的操作
export class Either {
  constructor(value, isRight = true) {
    this.value = value;
    this.isRight = isRight;
  }
  
  static left(value) {
    return new Either(value, false);
  }
  
  static right(value) {
    return new Either(value, true);
  }
  
  static of(value) {
    return Either.right(value);
  }
  
  static try(fn) {
    try {
      return Either.right(fn());
    } catch (error) {
      return Either.left(error);
    }
  }
  
  isLeft() {
    return !this.isRight;
  }
  
  isRight() {
    return this.isRight;
  }
  
  map(fn) {
    return this.isLeft() ? this : Either.right(fn(this.value));
  }
  
  mapLeft(fn) {
    return this.isLeft() ? Either.left(fn(this.value)) : this;
  }
  
  flatMap(fn) {
    return this.isLeft() ? this : fn(this.value);
  }
  
  chain(fn) {
    return this.flatMap(fn);
  }
  
  fold(onLeft, onRight) {
    return this.isLeft() ? onLeft(this.value) : onRight(this.value);
  }
  
  getOrElse(defaultValue) {
    return this.isLeft() ? defaultValue : this.value;
  }
  
  orElse(alternative) {
    return this.isLeft() ? alternative : this;
  }
  
  toString() {
    return this.isLeft() 
      ? `Either.Left(${this.value})` 
      : `Either.Right(${this.value})`;
  }
}

// IO函子 - 处理副作用
export class IO {
  constructor(effect) {
    this.effect = effect;
  }
  
  static of(value) {
    return new IO(() => value);
  }
  
  static from(effect) {
    return new IO(effect);
  }
  
  map(fn) {
    return new IO(() => fn(this.effect()));
  }
  
  flatMap(fn) {
    return new IO(() => fn(this.effect()).effect());
  }
  
  chain(fn) {
    return this.flatMap(fn);
  }
  
  run() {
    return this.effect();
  }
  
  toString() {
    return 'IO(?)';
  }
}

// Task函子 - 处理异步操作
export class Task {
  constructor(computation) {
    this.computation = computation;
  }
  
  static of(value) {
    return new Task((resolve) => resolve(value));
  }
  
  static rejected(error) {
    return new Task((_, reject) => reject(error));
  }
  
  static fromPromise(promiseFactory) {
    return new Task((resolve, reject) => {
      promiseFactory().then(resolve).catch(reject);
    });
  }
  
  map(fn) {
    return new Task((resolve, reject) => {
      this.computation(
        value => resolve(fn(value)),
        reject
      );
    });
  }
  
  flatMap(fn) {
    return new Task((resolve, reject) => {
      this.computation(
        value => fn(value).computation(resolve, reject),
        reject
      );
    });
  }
  
  chain(fn) {
    return this.flatMap(fn);
  }
  
  mapError(fn) {
    return new Task((resolve, reject) => {
      this.computation(
        resolve,
        error => reject(fn(error))
      );
    });
  }
  
  fold(onError, onSuccess) {
    return new Task((resolve) => {
      this.computation(
        value => resolve(onSuccess(value)),
        error => resolve(onError(error))
      );
    });
  }
  
  run() {
    return new Promise((resolve, reject) => {
      this.computation(resolve, reject);
    });
  }
  
  toString() {
    return 'Task(?)';
  }
}

// List函子
export class List {
  constructor(items = []) {
    this.items = [...items];
  }
  
  static of(...items) {
    return new List(items);
  }
  
  static empty() {
    return new List([]);
  }
  
  map(fn) {
    return new List(this.items.map(fn));
  }
  
  flatMap(fn) {
    return new List(this.items.flatMap(item => fn(item).items));
  }
  
  chain(fn) {
    return this.flatMap(fn);
  }
  
  filter(predicate) {
    return new List(this.items.filter(predicate));
  }
  
  reduce(fn, initial) {
    return this.items.reduce(fn, initial);
  }
  
  fold(initial, fn) {
    return this.items.reduce(fn, initial);
  }
  
  concat(other) {
    return new List([...this.items, ...other.items]);
  }
  
  head() {
    return this.items.length > 0 ? Maybe.some(this.items[0]) : Maybe.none();
  }
  
  tail() {
    return this.items.length > 0 
      ? new List(this.items.slice(1)) 
      : List.empty();
  }
  
  isEmpty() {
    return this.items.length === 0;
  }
  
  size() {
    return this.items.length;
  }
  
  toArray() {
    return [...this.items];
  }
  
  toString() {
    return `List([${this.items.join(', ')}])`;
  }
}

// Reader函子 - 依赖注入
export class Reader {
  constructor(computation) {
    this.computation = computation;
  }
  
  static of(value) {
    return new Reader(() => value);
  }
  
  static ask() {
    return new Reader(env => env);
  }
  
  map(fn) {
    return new Reader(env => fn(this.computation(env)));
  }
  
  flatMap(fn) {
    return new Reader(env => fn(this.computation(env)).computation(env));
  }
  
  chain(fn) {
    return this.flatMap(fn);
  }
  
  run(environment) {
    return this.computation(environment);
  }
  
  local(fn) {
    return new Reader(env => this.computation(fn(env)));
  }
  
  toString() {
    return 'Reader(?)';
  }
}

// State函子 - 状态管理
export class State {
  constructor(computation) {
    this.computation = computation;
  }
  
  static of(value) {
    return new State(state => [value, state]);
  }
  
  static get() {
    return new State(state => [state, state]);
  }
  
  static put(newState) {
    return new State(() => [undefined, newState]);
  }
  
  static modify(fn) {
    return new State(state => [undefined, fn(state)]);
  }
  
  map(fn) {
    return new State(state => {
      const [value, newState] = this.computation(state);
      return [fn(value), newState];
    });
  }
  
  flatMap(fn) {
    return new State(state => {
      const [value, newState] = this.computation(state);
      return fn(value).computation(newState);
    });
  }
  
  chain(fn) {
    return this.flatMap(fn);
  }
  
  run(initialState) {
    return this.computation(initialState);
  }
  
  evalState(initialState) {
    return this.computation(initialState)[0];
  }
  
  execState(initialState) {
    return this.computation(initialState)[1];
  }
  
  toString() {
    return 'State(?)';
  }
}

// 工具函数
export const liftA2 = (fn) => (fa, fb) => 
  fa.flatMap(a => fb.map(b => fn(a, b)));

export const sequence = (functors) => {
  if (functors.length === 0) {
    return functors[0]?.constructor.of([]) || Maybe.of([]);
  }
  
  return functors.reduce(
    (acc, functor) => liftA2((arr, val) => [...arr, val])(acc, functor),
    functors[0].constructor.of([])
  );
};

export const traverse = (fn) => (functors) => 
  sequence(functors.map(fn));

// 实用函数
export const safe = (fn) => (...args) => {
  try {
    const result = fn(...args);
    // 对于parseInt这种函数，NaN也应该被视为无效结果
    if (result === null || result === undefined || (typeof result === 'number' && isNaN(result))) {
      return Maybe.none();
    }
    return Maybe.some(result);
  } catch (error) {
    return Maybe.none();
  }
};

export const safeDiv = (a, b) => 
  b === 0 ? Maybe.none() : Maybe.some(a / b);

export const safeProp = (key) => (obj) => 
  obj && obj[key] !== undefined ? Maybe.some(obj[key]) : Maybe.none();

export const safeHead = (arr) => 
  arr && arr.length > 0 ? Maybe.some(arr[0]) : Maybe.none();

// 异步工具
export const asyncMap = (fn) => (task) => 
  task.map(fn);

export const asyncChain = (fn) => (task) => 
  task.chain(fn);

export const delay = (ms) => 
  Task.fromPromise(() => new Promise(resolve => setTimeout(resolve, ms)));

export const timeout = (ms, task) => 
  Task.fromPromise(() => 
    Promise.race([
      task.run(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout')), ms)
      )
    ])
  );