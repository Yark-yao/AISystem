/**
 * 不可变性测试
 */

import { test } from 'node:test';
import assert from 'node:assert';
import {
  updateUser,
  append,
  prepend,
  remove,
  update,
  filter,
  sort,
  ImmutableSet,
  ImmutableMap,
  deepClone,
  deepFreeze,
  createStore,
  createHistory
} from '../core/immutability.js';

test('updateUser - 不可变对象更新', () => {
  const user = { id: 1, name: 'Alice', age: 25 };
  const updated = updateUser(user, { age: 26 });
  
  assert.strictEqual(user.age, 25); // 原对象未改变
  assert.strictEqual(updated.age, 26);
  assert.strictEqual(updated.name, 'Alice'); // 其他属性保持不变
  assert.notStrictEqual(user, updated); // 返回新对象
});

test('数组不可变操作', () => {
  const arr = [1, 2, 3];
  
  // append
  const appended = append(arr, 4);
  assert.deepStrictEqual(appended, [1, 2, 3, 4]);
  assert.deepStrictEqual(arr, [1, 2, 3]); // 原数组未改变
  
  // prepend
  const prepended = prepend(arr, 0);
  assert.deepStrictEqual(prepended, [0, 1, 2, 3]);
  
  // remove
  const removed = remove(arr, 1);
  assert.deepStrictEqual(removed, [1, 3]);
  
  // update
  const updated = update(arr, 1, 20);
  assert.deepStrictEqual(updated, [1, 20, 3]);
  
  // sort
  const unsorted = [3, 1, 4, 1, 5];
  const sorted = sort(unsorted);
  assert.deepStrictEqual(sorted, [1, 1, 3, 4, 5]);
  assert.deepStrictEqual(unsorted, [3, 1, 4, 1, 5]); // 原数组未改变
});

test('ImmutableSet - 不可变集合', () => {
  const set1 = new ImmutableSet([1, 2, 3]);
  const set2 = set1.add(4);
  const set3 = set2.add(3); // 添加已存在的元素
  
  assert.strictEqual(set1.size, 3);
  assert.strictEqual(set2.size, 4);
  assert.strictEqual(set3.size, 4); // 大小不变
  assert.strictEqual(set3, set2); // 返回相同实例
  
  const set4 = set2.delete(2);
  assert.strictEqual(set4.size, 3);
  assert.strictEqual(set2.size, 4); // 原集合未改变
});

test('ImmutableMap - 不可变映射', () => {
  const map1 = new ImmutableMap([['a', 1], ['b', 2]]);
  const map2 = map1.set('c', 3);
  const map3 = map2.set('a', 10);
  
  assert.strictEqual(map1.get('a'), 1);
  assert.strictEqual(map3.get('a'), 10);
  assert.strictEqual(map1.size, 2);
  assert.strictEqual(map2.size, 3);
  
  const map4 = map3.delete('b');
  assert.strictEqual(map4.size, 2);
  assert.strictEqual(map3.size, 3); // 原映射未改变
});

test('deepClone - 深拷贝', () => {
  const original = {
    a: 1,
    b: { c: 2, d: [3, 4] },
    e: new Date('2024-01-01')
  };
  
  const cloned = deepClone(original);
  
  assert.deepStrictEqual(cloned.b.d, [3, 4]);
  assert.notStrictEqual(cloned.b, original.b); // 嵌套对象也是新的
  assert.notStrictEqual(cloned.e, original.e); // Date 对象也被克隆
  assert.strictEqual(cloned.e.getTime(), original.e.getTime());
  
  // 修改克隆对象不影响原对象
  cloned.b.c = 20;
  assert.strictEqual(original.b.c, 2);
});

test('deepFreeze - 深冻结', () => {
  const obj = {
    a: 1,
    b: { c: 2 }
  };
  
  const frozen = deepFreeze(obj);
  
  assert.throws(() => {
    frozen.a = 10;
  });
  
  assert.throws(() => {
    frozen.b.c = 20;
  });
});

test('createStore - 状态管理', () => {
  const store = createStore({ count: 0 });
  
  assert.strictEqual(store.getState().count, 0);
  
  // 更新状态
  store.setState(state => ({ count: state.count + 1 }));
  assert.strictEqual(store.getState().count, 1);
  
  // 订阅变化
  let notified = false;
  const unsubscribe = store.subscribe(state => {
    notified = true;
  });
  
  store.setState({ count: 2 });
  assert.strictEqual(notified, true);
  
  // 取消订阅
  notified = false;
  unsubscribe();
  store.setState({ count: 3 });
  assert.strictEqual(notified, false);
});

test('createHistory - 历史记录', () => {
  const history = createHistory();
  
  history.push({ value: 1 });
  history.push({ value: 2 });
  history.push({ value: 3 });
  
  assert.deepStrictEqual(history.getCurrentState(), { value: 3 });
  
  // 撤销
  assert.deepStrictEqual(history.undo(), { value: 2 });
  assert.deepStrictEqual(history.undo(), { value: 1 });
  assert.strictEqual(history.undo(), null); // 没有更多历史
  
  // 重做
  assert.deepStrictEqual(history.redo(), { value: 2 });
  
  // 添加新状态会清除重做历史
  history.push({ value: 4 });
  assert.strictEqual(history.redo(), null);
});