/**
 * 函数式编程示例主入口
 * 运行各种实际应用示例
 */

import todoApp from './todo-app.js';
import dataProcessing from './data-processing.js';

console.log('🚀 JavaScript 函数式编程实践示例\n');

// Todo应用示例
console.log('=== Todo应用示例 ===');
const app = todoApp.createTodoApp();

// 添加一些示例todos
console.log('\n添加示例todos...');
app.addTodo('学习函数式编程');
app.addTodo('实现纯函数');
app.addTodo('掌握函数组合');

// 显示todos
console.log('\n当前todos:');
const todos = app.getTodos();
todos.forEach((todo, index) => {
  console.log(`${index + 1}. [${todo.completed ? '✓' : ' '}] ${todo.text}`);
});

// 切换第一个todo的状态
console.log('\n完成第一个todo...');
if (todos.length > 0) {
  app.toggleTodo(todos[0].id);
}

// 显示统计信息
const stats = app.getStats();
console.log(`\n统计: 总计${stats.total}个, 已完成${stats.completed}个, 待完成${stats.active}个`);

// 设置过滤器
app.setFilter('active');
const activeTodos = app.getFilteredTodos();
console.log(`\n待完成的todos (${activeTodos.length}个):`);
activeTodos.forEach((todo, index) => {
  console.log(`${index + 1}. ${todo.text}`);
});

// 运行数据处理示例
console.log('\n');
await dataProcessing.runDataProcessingExample();

console.log('\n✨ 示例运行完成！');
console.log('\n你可以查看以下文件了解更多：');
console.log('- core/ 目录：核心函数式编程工具');
console.log('- examples/ 目录：实际应用示例');
console.log('- test.js：测试用例');

// 清理资源
app.destroy();