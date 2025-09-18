/**
 * 数据处理管道示例
 * 展示如何使用函数式编程处理复杂数据
 */

import { pipe, map, filter, reduce, groupBy, sortBy } from '../core/higher-order-functions.js';
import { curry } from '../core/currying-partial.js';
import { Maybe, Either, List, Task } from '../core/functors-monads.js';

// 示例数据
export const sampleData = {
  users: [
    { id: 1, name: 'Alice', age: 28, email: 'alice@example.com', active: true, department: 'Engineering' },
    { id: 2, name: 'Bob', age: 32, email: 'bob@example.com', active: true, department: 'Marketing' },
    { id: 3, name: 'Charlie', age: 25, email: 'charlie@example.com', active: false, department: 'Engineering' },
    { id: 4, name: 'Diana', age: 30, email: 'diana@example.com', active: true, department: 'Sales' },
    { id: 5, name: 'Eve', age: 27, email: 'eve@example.com', active: true, department: 'Engineering' }
  ],
  
  orders: [
    { id: 101, userId: 1, amount: 150.00, date: '2024-01-15', status: 'completed' },
    { id: 102, userId: 2, amount: 89.99, date: '2024-01-16', status: 'pending' },
    { id: 103, userId: 1, amount: 200.50, date: '2024-01-17', status: 'completed' },
    { id: 104, userId: 3, amount: 75.25, date: '2024-01-18', status: 'cancelled' },
    { id: 105, userId: 4, amount: 120.00, date: '2024-01-19', status: 'completed' },
    { id: 106, userId: 2, amount: 45.75, date: '2024-01-20', status: 'completed' }
  ]
};

// 基础数据处理函数
export const dataUtils = {
  // 安全属性访问
  prop: curry((key, obj) => 
    obj && obj[key] !== undefined ? Maybe.some(obj[key]) : Maybe.none()
  ),
  
  // 安全数组访问
  nth: curry((index, arr) => 
    arr && arr[index] !== undefined ? Maybe.some(arr[index]) : Maybe.none()
  ),
  
  // 类型检查
  isString: (value) => typeof value === 'string',
  isNumber: (value) => typeof value === 'number',
  isArray: (value) => Array.isArray(value),
  isObject: (value) => value !== null && typeof value === 'object' && !Array.isArray(value),
  
  // 数据转换
  toNumber: (value) => {
    const num = Number(value);
    return isNaN(num) ? Maybe.none() : Maybe.some(num);
  },
  
  toDate: (value) => {
    try {
      const date = new Date(value);
      return isNaN(date.getTime()) ? Maybe.none() : Maybe.some(date);
    } catch {
      return Maybe.none();
    }
  },
  
  // 数据验证
  validate: curry((validator, value) => 
    validator(value) ? Either.right(value) : Either.left('Validation failed')
  ),
  
  // 数据清洗
  trim: (str) => typeof str === 'string' ? str.trim() : str,
  lowercase: (str) => typeof str === 'string' ? str.toLowerCase() : str,
  uppercase: (str) => typeof str === 'string' ? str.toUpperCase() : str
};

// 用户数据处理管道
export const userProcessing = {
  // 获取活跃用户
  getActiveUsers: filter(user => user.active),
  
  // 按部门分组
  groupByDepartment: groupBy(user => user.department),
  
  // 按年龄排序
  sortByAge: sortBy(user => user.age),
  
  // 提取用户信息
  extractUserInfo: map(user => ({
    id: user.id,
    name: user.name,
    email: user.email,
    department: user.department
  })),
  
  // 计算平均年龄
  calculateAverageAge: (users) => {
    if (users.length === 0) return 0;
    const totalAge = users.reduce((sum, user) => sum + user.age, 0);
    return totalAge / users.length;
  },
  
  // 用户统计
  getUserStats: (users) => ({
    total: users.length,
    active: users.filter(u => u.active).length,
    inactive: users.filter(u => !u.active).length,
    departments: Object.keys(userProcessing.groupByDepartment(users)),
    averageAge: userProcessing.calculateAverageAge(users)
  })
};

// 订单数据处理管道
export const orderProcessing = {
  // 获取已完成订单
  getCompletedOrders: filter(order => order.status === 'completed'),
  
  // 按用户分组
  groupByUser: groupBy(order => order.userId),
  
  // 按日期排序
  sortByDate: sortBy(order => new Date(order.date)),
  
  // 计算总金额
  calculateTotal: pipe(
    map(order => order.amount),
    reduce((sum, amount) => sum + amount, 0)
  ),
  
  // 订单统计
  getOrderStats: (orders) => ({
    total: orders.length,
    completed: orders.filter(o => o.status === 'completed').length,
    pending: orders.filter(o => o.status === 'pending').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
    totalAmount: orderProcessing.calculateTotal(orders),
    averageAmount: orders.length > 0 
      ? orderProcessing.calculateTotal(orders) / orders.length 
      : 0
  })
};

// 复合数据处理 - 用户和订单关联
export const joinUserOrders = curry((users, orders) => {
  const userMap = new Map(users.map(user => [user.id, user]));
  
  return orders
    .map(order => ({
      ...order,
      user: userMap.get(order.userId) || null
    }))
    .filter(order => order.user !== null);
});

// 高级数据分析管道
export const dataAnalysis = {
  // 用户消费分析
  getUserSpendingAnalysis: (users, orders) => {
    const joinedOrders = joinUserOrders(users)(orders);
    const groupedByUser = groupBy(order => order.user.id)(joinedOrders);
    const entries = Object.entries(groupedByUser);
    const analysisData = entries.map(([userId, orders]) => ({
      userId: parseInt(userId),
      user: orders[0].user,
      orderCount: orders.length,
      totalSpent: orderProcessing.calculateTotal(orders),
      averageOrderValue: orderProcessing.calculateTotal(orders) / orders.length,
      lastOrderDate: Math.max(...orders.map(o => new Date(o.date).getTime()))
    }));
    return sortBy(analysis => -analysis.totalSpent)(analysisData);
  },
  
  // 部门销售分析
  getDepartmentSalesAnalysis: (users, orders) => {
    const joinedOrders = joinUserOrders(users)(orders);
    const completedOrders = filter(order => order.status === 'completed')(joinedOrders);
    const groupedByDept = groupBy(order => order.user.department)(completedOrders);
    const entries = Object.entries(groupedByDept);
    const analysisData = entries.map(([department, orders]) => ({
      department,
      orderCount: orders.length,
      totalRevenue: orderProcessing.calculateTotal(orders),
      averageOrderValue: orderProcessing.calculateTotal(orders) / orders.length,
      uniqueCustomers: new Set(orders.map(o => o.userId)).size
    }));
    return sortBy(analysis => -analysis.totalRevenue)(analysisData);
  },
  
  // 时间序列分析
  getTimeSeriesAnalysis: (orders) => {
    const completedOrders = orderProcessing.getCompletedOrders(orders);
    const groupedByMonth = groupBy(order => order.date.substring(0, 7))(completedOrders);
    const entries = Object.entries(groupedByMonth);
    const analysisData = entries.map(([month, orders]) => ({
      month,
      orderCount: orders.length,
      revenue: orderProcessing.calculateTotal(orders),
      uniqueCustomers: new Set(orders.map(o => o.userId)).size
    }));
    return sortBy(analysis => analysis.month)(analysisData);
  }
};

// 异步数据处理
export const asyncDataProcessing = {
  // 模拟API调用
  fetchUsers: () => Task.fromPromise(() => 
    new Promise(resolve => 
      setTimeout(() => resolve(sampleData.users), 100)
    )
  ),
  
  fetchOrders: () => Task.fromPromise(() => 
    new Promise(resolve => 
      setTimeout(() => resolve(sampleData.orders), 150)
    )
  ),
  
  // 并行获取数据
  fetchAllData: () => {
    const usersTask = asyncDataProcessing.fetchUsers();
    const ordersTask = asyncDataProcessing.fetchOrders();
    
    return Task.fromPromise(async () => {
      const [users, orders] = await Promise.all([
        usersTask.run(),
        ordersTask.run()
      ]);
      return { users, orders };
    });
  },
  
  // 处理获取到的数据
  processData: ({ users, orders }) => Task.of({
    userStats: userProcessing.getUserStats(users),
    orderStats: orderProcessing.getOrderStats(orders),
    spendingAnalysis: dataAnalysis.getUserSpendingAnalysis(users, orders),
    departmentAnalysis: dataAnalysis.getDepartmentSalesAnalysis(users, orders),
    timeSeriesAnalysis: dataAnalysis.getTimeSeriesAnalysis(orders)
  })
};

// 数据导出功能
export const dataExport = {
  // 转换为CSV格式
  toCSV: (data, headers) => {
    if (!Array.isArray(data) || data.length === 0) {
      return Either.left('No data to export');
    }
    
    try {
      const csvHeaders = headers || Object.keys(data[0]);
      const csvRows = data.map(row => 
        csvHeaders.map(header => {
          const value = row[header];
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        }).join(',')
      );
      
      const csv = [csvHeaders.join(','), ...csvRows].join('\n');
      return Either.right(csv);
    } catch (error) {
      return Either.left(`CSV export failed: ${error.message}`);
    }
  },
  
  // 转换为JSON格式
  toJSON: (data) => {
    try {
      return Either.right(JSON.stringify(data, null, 2));
    } catch (error) {
      return Either.left(`JSON export failed: ${error.message}`);
    }
  },
  
  // 生成报告
  generateReport: (analysisData) => {
    const report = {
      generatedAt: new Date().toISOString(),
      summary: {
        totalUsers: analysisData.userStats.total,
        totalOrders: analysisData.orderStats.total,
        totalRevenue: analysisData.orderStats.totalAmount,
        topSpender: analysisData.spendingAnalysis[0]?.user.name || 'N/A',
        topDepartment: analysisData.departmentAnalysis[0]?.department || 'N/A'
      },
      details: analysisData
    };
    
    return Either.right(report);
  }
};

// 使用示例
export const runDataProcessingExample = async () => {
  console.log('=== 函数式数据处理示例 ===\n');
  
  try {
    // 异步获取数据
    const dataResult = await asyncDataProcessing.fetchAllData().run();
    console.log('数据获取成功');
    
    // 处理数据
    const analysisResult = await asyncDataProcessing.processData(dataResult).run();
    console.log('数据分析完成');
    
    // 生成报告
    const reportResult = dataExport.generateReport(analysisResult);
    
    reportResult.fold(
      error => console.error('报告生成失败:', error),
      report => {
        console.log('\n=== 数据分析报告 ===');
        console.log(`生成时间: ${report.generatedAt}`);
        console.log('\n摘要信息:');
        console.log(`- 总用户数: ${report.summary.totalUsers}`);
        console.log(`- 总订单数: ${report.summary.totalOrders}`);
        console.log(`- 总收入: $${report.summary.totalRevenue.toFixed(2)}`);
        console.log(`- 最高消费用户: ${report.summary.topSpender}`);
        console.log(`- 销售最佳部门: ${report.summary.topDepartment}`);
        
        console.log('\n用户消费排行:');
        report.details.spendingAnalysis.slice(0, 3).forEach((user, index) => {
          console.log(`${index + 1}. ${user.user.name} - $${user.totalSpent.toFixed(2)}`);
        });
        
        console.log('\n部门销售分析:');
        report.details.departmentAnalysis.forEach(dept => {
          console.log(`- ${dept.department}: $${dept.totalRevenue.toFixed(2)} (${dept.orderCount}单)`);
        });
      }
    );
    
  } catch (error) {
    console.error('数据处理失败:', error);
  }
};

// 导出所有功能
export default {
  sampleData,
  dataUtils,
  userProcessing,
  orderProcessing,
  joinUserOrders,
  dataAnalysis,
  asyncDataProcessing,
  dataExport,
  runDataProcessingExample
};