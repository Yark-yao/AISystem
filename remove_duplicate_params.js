/**
 * 去掉URL中重复的参数（保留第一个值）
 * @param {string} url - 输入的URL字符串
 * @returns {string} 去重后的URL字符串
 */
function removeDuplicateParams(url) {
    try {
        const urlObj = new URL(url);
        const params = new URLSearchParams(urlObj.search);
        
        // 创建一个新的URLSearchParams对象，只保留第一次出现的参数
        const uniqueParams = new URLSearchParams();
        const seen = new Set();
        
        for (const [key, value] of params) {
            if (!seen.has(key)) {
                seen.add(key);
                uniqueParams.append(key, value);
            }
        }
        
        urlObj.search = uniqueParams.toString();
        return urlObj.toString();
    } catch (error) {
        console.error('Invalid URL:', error);
        return url;
    }
}

/**
 * 去掉URL中重复的参数（保留最后一个值）
 * @param {string} url - 输入的URL字符串
 * @returns {string} 去重后的URL字符串
 */
function removeDuplicateParamsKeepLast(url) {
    try {
        const urlObj = new URL(url);
        const params = new URLSearchParams(urlObj.search);
        
        // 使用Map来保留最后一个值
        const paramMap = new Map();
        
        for (const [key, value] of params) {
            paramMap.set(key, value);
        }
        
        // 重建查询参数
        const uniqueParams = new URLSearchParams();
        for (const [key, value] of paramMap) {
            uniqueParams.append(key, value);
        }
        
        urlObj.search = uniqueParams.toString();
        return urlObj.toString();
    } catch (error) {
        console.error('Invalid URL:', error);
        return url;
    }
}

/**
 * 去掉URL中重复的参数（保留原始顺序）
 * @param {string} url - 输入的URL字符串
 * @returns {string} 去重后的URL字符串
 */
function removeDuplicateParamsPreserveOrder(url) {
    try {
        const urlObj = new URL(url);
        const queryString = urlObj.search.substring(1); // 去掉开头的?
        
        if (!queryString) return url;
        
        const paramPairs = queryString.split('&');
        const seen = new Set();
        const uniquePairs = [];
        
        for (const pair of paramPairs) {
            const [key] = pair.split('=');
            if (!seen.has(key)) {
                seen.add(key);
                uniquePairs.push(pair);
            }
        }
        
        urlObj.search = uniquePairs.join('&');
        return urlObj.toString();
    } catch (error) {
        console.error('Invalid URL:', error);
        return url;
    }
}

// 测试代码
if (typeof module === 'undefined') { // 浏览器环境
    const testUrls = [
        "https://example.com/path?param1=value1&param2=value2&param1=value3&param3=value4",
        "https://example.com/search?q=python&lang=en&q=javascript&sort=date&lang=zh",
        "https://example.com?a=1&b=2&c=3&a=4&b=5",
        "https://example.com/page?empty=&key=value&empty=test",
    ];
    
    console.log("测试去重URL参数的方法：\n");
    
    testUrls.forEach(url => {
        console.log(`原始URL: ${url}`);
        console.log(`保留第一个值: ${removeDuplicateParams(url)}`);
        console.log(`保留最后一个值: ${removeDuplicateParamsKeepLast(url)}`);
        console.log(`保留原始顺序: ${removeDuplicateParamsPreserveOrder(url)}`);
        console.log("-".repeat(80));
    });
} else { // Node.js环境
    // 测试
    const testUrls = [
        "https://example.com/path?param1=value1&param2=value2&param1=value3&param3=value4",
        "https://example.com/search?q=python&lang=en&q=javascript&sort=date&lang=zh",
        "https://example.com?a=1&b=2&c=3&a=4&b=5",
        "https://example.com/page?empty=&key=value&empty=test",
    ];
    
    console.log("测试去重URL参数的方法：\n");
    
    testUrls.forEach(url => {
        console.log(`原始URL: ${url}`);
        console.log(`保留第一个值: ${removeDuplicateParams(url)}`);
        console.log(`保留最后一个值: ${removeDuplicateParamsKeepLast(url)}`);
        console.log(`保留原始顺序: ${removeDuplicateParamsPreserveOrder(url)}`);
        console.log("-".repeat(80));
    });
    
    // 导出函数
    module.exports = {
        removeDuplicateParams,
        removeDuplicateParamsKeepLast,
        removeDuplicateParamsPreserveOrder
    };
}