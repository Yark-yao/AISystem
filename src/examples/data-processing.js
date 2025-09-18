/**
 * 数据处理示例 - 函数式编程实践
 * 展示如何使用函数式编程处理复杂的数据转换和分析任务
 */

import { pipe, compose, Maybe, Result } from '../core/composition.js';
import { 
  curry, map, filter, reduce, orderBy,
  prop, path, pick, omit, assoc 
} from '../core/currying.js';
import { groupBy as groupByHOF } from '../core/higher-order.js';
import * as FP from '../utils/fp-utils.js';
import { sort, sortBy } from '../core/immutability.js';
import { unique, sum, average } from '../core/pure-functions.js';

// ========== 数据转换工具 ==========

// CSV 解析器
export const parseCSV = curry((delimiter, hasHeader, csvString) => {
  const lines = csvString.trim().split('\n');
  const headers = hasHeader ? lines[0].split(delimiter) : null;
  const dataLines = hasHeader ? lines.slice(1) : lines;
  
  return dataLines.map(line => {
    const values = line.split(delimiter);
    if (headers) {
      return headers.reduce((obj, header, index) => {
        obj[header.trim()] = values[index]?.trim() || '';
        return obj;
      }, {});
    }
    return values.map(v => v.trim());
  });
});

// JSON 路径提取器
export const extractFromJSON = curry((pathStr, json) => {
  try {
    const data = typeof json === 'string' ? JSON.parse(json) : json;
    return Result.ok(path(pathStr.split('.'), data));
  } catch (error) {
    return Result.error(`Failed to extract path ${pathStr}: ${error.message}`);
  }
});

// 数据类型转换
export const toNumber = value => {
  const num = Number(value);
  return isNaN(num) ? Maybe.of(null) : Maybe.of(num);
};

export const toBoolean = value => {
  if (typeof value === 'boolean') return Maybe.of(value);
  if (typeof value === 'string') {
    const lower = value.toLowerCase();
    if (lower === 'true' || lower === '1' || lower === 'yes') return Maybe.of(true);
    if (lower === 'false' || lower === '0' || lower === 'no') return Maybe.of(false);
  }
  return Maybe.of(null);
};

export const toDate = value => {
  const date = new Date(value);
  return isNaN(date.getTime()) ? Maybe.of(null) : Maybe.of(date);
};

// ========== 数据验证和清洗 ==========

// 验证规则
export const ValidationRules = {
  required: value => value != null && value !== '' ? null : 'Required field',
  
  email: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : 'Invalid email',
  
  minLength: min => value => 
    value && value.length >= min ? null : `Minimum length is ${min}`,
  
  maxLength: max => value => 
    value && value.length <= max ? null : `Maximum length is ${max}`,
  
  pattern: (regex, message) => value => 
    regex.test(value) ? null : message || 'Invalid format',
  
  range: (min, max) => value => {
    const num = Number(value);
    return !isNaN(num) && num >= min && num <= max 
      ? null 
      : `Value must be between ${min} and ${max}`;
  }
};

// 数据验证器
export const createValidator = rules => data => {
  const errors = {};
  
  Object.entries(rules).forEach(([field, fieldRules]) => {
    const value = data[field];
    const fieldErrors = fieldRules
      .map(rule => rule(value))
      .filter(error => error !== null);
    
    if (fieldErrors.length > 0) {
      errors[field] = fieldErrors;
    }
  });
  
  return Object.keys(errors).length === 0 
    ? Result.ok(data) 
    : Result.error(errors);
};

// 数据清洗函数
export const cleanData = curry((cleaners, data) => {
  return Object.entries(data).reduce((cleaned, [key, value]) => {
    const cleaner = cleaners[key];
    cleaned[key] = cleaner ? cleaner(value) : value;
    return cleaned;
  }, {});
});

// 常用清洗器
export const Cleaners = {
  trim: value => typeof value === 'string' ? value.trim() : value,
  
  lowercase: value => typeof value === 'string' ? value.toLowerCase() : value,
  
  uppercase: value => typeof value === 'string' ? value.toUpperCase() : value,
  
  removeSpaces: value => 
    typeof value === 'string' ? value.replace(/\s+/g, '') : value,
  
  normalizeSpaces: value => 
    typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : value,
  
  removeSpecialChars: value => 
    typeof value === 'string' ? value.replace(/[^a-zA-Z0-9\s]/g, '') : value,
  
  parseNumber: value => {
    const num = Number(value);
    return isNaN(num) ? null : num;
  },
  
  parseDate: value => {
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }
};

// ========== 数据聚合和统计 ==========

// 基础统计函数
export const median = values => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 
    ? (sorted[mid - 1] + sorted[mid]) / 2 
    : sorted[mid];
};

export const mode = values => {
  const frequency = values.reduce((freq, value) => {
    freq[value] = (freq[value] || 0) + 1;
    return freq;
  }, {});
  
  let maxFreq = 0;
  let modes = [];
  
  Object.entries(frequency).forEach(([value, freq]) => {
    if (freq > maxFreq) {
      maxFreq = freq;
      modes = [value];
    } else if (freq === maxFreq) {
      modes.push(value);
    }
  });
  
  return modes;
};

export const standardDeviation = values => {
  const avg = average(values);
  const squaredDiffs = values.map(value => Math.pow(value - avg, 2));
  return Math.sqrt(average(squaredDiffs));
};

// 高级聚合函数
export const aggregate = curry((aggregations, data) => {
  return Object.entries(aggregations).reduce((result, [key, config]) => {
    const { field, operation, filter: filterFn } = config;
    
    let values = data.map(item => item[field]);
    
    if (filterFn) {
      values = data
        .filter(filterFn)
        .map(item => item[field]);
    }
    
    result[key] = operation(values);
    return result;
  }, {});
});

// 分组聚合
export const groupByAndAggregate = curry((groupField, aggregations, data) => {
  const groups = FP.groupBy(prop(groupField), data);
  
  return Object.entries(groups).reduce((result, [groupKey, groupData]) => {
    result[groupKey] = aggregate(aggregations, groupData);
    return result;
  }, {});
});

// ========== 数据转换管道 ==========

// ETL (Extract, Transform, Load) 管道
export const createETLPipeline = () => {
  let extractors = [];
  let transformers = [];
  let loaders = [];
  
  const pipeline = {
    extract(fn) {
      extractors.push(fn);
      return pipeline;
    },
    
    transform(fn) {
      transformers.push(fn);
      return pipeline;
    },
    
    load(fn) {
      loaders.push(fn);
      return pipeline;
    },
    
    async execute(source) {
      try {
        // Extract
        let data = source;
        for (const extractor of extractors) {
          data = await extractor(data);
        }
        
        // Transform
        for (const transformer of transformers) {
          data = await transformer(data);
        }
        
        // Load
        for (const loader of loaders) {
          await loader(data);
        }
        
        return Result.ok(data);
      } catch (error) {
        return Result.error(error.message);
      }
    }
  };
  
  return pipeline;
};

// ========== 实际应用示例 ==========

// 1. 销售数据分析
export const analyzeSalesData = pipe(
  // 清洗数据
  map(cleanData({
    date: Cleaners.parseDate,
    amount: Cleaners.parseNumber,
    product: Cleaners.trim,
    region: Cleaners.uppercase
  })),
  
  // 过滤有效数据
  filter(item => item.amount > 0 && item.date),
  
  // 计算每个产品的销售统计
  data => {
    const byProduct = FP.groupBy(prop('product'), data);
    
    return Object.entries(byProduct).map(([product, sales]) => ({
      product,
      totalSales: sum(sales.map(prop('amount'))),
      averageSale: average(sales.map(prop('amount'))),
      salesCount: sales.length,
      regions: unique(sales.map(prop('region')))
    }));
  },
  
  // 按总销售额排序
  orderBy('totalSales', 'desc')
);

// 2. 用户行为分析
export const analyzeUserBehavior = pipe(
  // 按用户分组
  FP.groupBy(prop('userId')),
  
  // 计算每个用户的行为指标
  map(userEvents => ({
    userId: userEvents[0].userId,
    totalEvents: userEvents.length,
    uniqueActions: unique(userEvents.map(prop('action'))).length,
    averageSessionDuration: average(
      userEvents
        .filter(e => e.duration)
        .map(prop('duration'))
    ),
    lastActivity: new Date(
      Math.max(...userEvents.map(e => new Date(e.timestamp)))
    )
  })),
  
  // 转换为数组
  Object.values,
  
  // 识别活跃用户
  map(user => assoc(
    'isActive', 
    user.totalEvents > 10 && user.uniqueActions > 3,
    user
  ))
);

// 3. 日志分析
export const analyzeLogData = curry((severityLevels, timeWindow, logs) => {
  const now = new Date();
  const windowStart = new Date(now - timeWindow);
  
  return pipe(
    // 解析日志
    map(log => {
      const [timestamp, level, ...messageParts] = log.split(' ');
      return {
        timestamp: new Date(timestamp),
        level,
        message: messageParts.join(' ')
      };
    }),
    
    // 过滤时间窗口内的日志
    filter(log => log.timestamp >= windowStart),
    
    // 按严重级别分组
    FP.groupBy(prop('level')),
    
    // 计算统计信息
    groups => {
      const stats = severityLevels.map(level => ({
        level,
        count: (groups[level] || []).length,
        percentage: ((groups[level] || []).length / Object.values(groups).flat().length) * 100
      }));
      
      return {
        totalLogs: Object.values(groups).flat().length,
        byLevel: stats,
        criticalLogs: groups['ERROR'] || [],
        warningLogs: groups['WARN'] || []
      };
    }
  )(logs);
});

// 4. 数据质量检查
export const checkDataQuality = curry((rules, data) => {
  const results = data.map((record, index) => {
    const validation = createValidator(rules)(record);
    
    return {
      index,
      record,
      isValid: validation.isOk(),
      errors: validation.isError() ? validation.error : null
    };
  });
  
  const invalidRecords = results.filter(r => !r.isValid);
  
  return {
    totalRecords: data.length,
    validRecords: data.length - invalidRecords.length,
    invalidRecords: invalidRecords.length,
    qualityScore: ((data.length - invalidRecords.length) / data.length) * 100,
    errors: invalidRecords
  };
});

// 5. 报表生成器
export const createReportGenerator = config => {
  const { groupBy: groupField, metrics, filters = [] } = config;
  
  return pipe(
    // 应用过滤器
    data => filters.reduce((filtered, filterFn) => 
      filtered.filter(filterFn), data
    ),
    
    // 分组和聚合
    groupByAndAggregate(groupField, metrics),
    
    // 格式化报表
    groups => ({
      generatedAt: new Date().toISOString(),
      groupBy: groupField,
      groups: Object.entries(groups).map(([key, metrics]) => ({
        [groupField]: key,
        ...metrics
      })),
      summary: {
        totalGroups: Object.keys(groups).length,
        metrics: Object.keys(metrics)
      }
    })
  );
};