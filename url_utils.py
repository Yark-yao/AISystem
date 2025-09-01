#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
URL工具函数模块
提供处理URL的实用功能，包括去除重复参数等
"""

from urllib.parse import urlparse, parse_qsl, urlencode, urlunparse
from typing import Dict, List, Tuple


def remove_duplicate_params(url: str, keep_last: bool = True) -> str:
    """
    去除URL中重复的参数
    
    Args:
        url (str): 需要处理的URL字符串
        keep_last (bool): 当参数重复时，是否保留最后一个值。
                         True表示保留最后一个值，False表示保留第一个值。
                         默认为True。
    
    Returns:
        str: 去除重复参数后的URL
        
    Examples:
        >>> remove_duplicate_params("https://example.com?a=1&b=2&a=3&c=4")
        'https://example.com?a=3&b=2&c=4'
        
        >>> remove_duplicate_params("https://example.com?a=1&b=2&a=3&c=4", keep_last=False)
        'https://example.com?a=1&b=2&c=4'
        
        >>> remove_duplicate_params("https://example.com/path?name=张三&age=25&name=李四")
        'https://example.com/path?name=李四&age=25'
    """
    if not url:
        return url
    
    # 解析URL
    parsed_url = urlparse(url)
    
    # 如果没有查询参数，直接返回原URL
    if not parsed_url.query:
        return url
    
    # 解析查询参数，保持顺序
    params = parse_qsl(parsed_url.query, keep_blank_values=True)
    
    # 去除重复参数
    unique_params = {}
    if keep_last:
        # 保留最后一个值：直接用字典覆盖，最后的值会保留
        for key, value in params:
            unique_params[key] = value
        # 按原始顺序重建参数列表
        final_params = []
        seen_keys = set()
        for key, value in reversed(params):
            if key not in seen_keys:
                final_params.append((key, value))
                seen_keys.add(key)
        final_params.reverse()
    else:
        # 保留第一个值：遇到重复的key就跳过
        seen_keys = set()
        final_params = []
        for key, value in params:
            if key not in seen_keys:
                final_params.append((key, value))
                seen_keys.add(key)
    
    # 重建查询字符串
    new_query = urlencode(final_params, doseq=False)
    
    # 重建URL
    new_parsed_url = parsed_url._replace(query=new_query)
    return urlunparse(new_parsed_url)


def get_duplicate_params(url: str) -> Dict[str, List[str]]:
    """
    获取URL中所有重复的参数及其值
    
    Args:
        url (str): 需要检查的URL字符串
    
    Returns:
        Dict[str, List[str]]: 重复参数的字典，键为参数名，值为该参数的所有值列表
                             只返回有重复的参数
    
    Examples:
        >>> get_duplicate_params("https://example.com?a=1&b=2&a=3&c=4&a=5")
        {'a': ['1', '3', '5']}
        
        >>> get_duplicate_params("https://example.com?a=1&b=2&c=3")
        {}
    """
    if not url:
        return {}
    
    parsed_url = urlparse(url)
    if not parsed_url.query:
        return {}
    
    params = parse_qsl(parsed_url.query, keep_blank_values=True)
    
    # 统计每个参数出现的次数和值
    param_counts = {}
    for key, value in params:
        if key not in param_counts:
            param_counts[key] = []
        param_counts[key].append(value)
    
    # 只返回重复的参数
    return {key: values for key, values in param_counts.items() if len(values) > 1}


def normalize_url_params(url: str, sort_params: bool = False, keep_last: bool = True) -> str:
    """
    标准化URL参数：去除重复参数，可选择性地对参数进行排序
    
    Args:
        url (str): 需要处理的URL字符串
        sort_params (bool): 是否对参数按字母顺序排序。默认为False。
        keep_last (bool): 当参数重复时，是否保留最后一个值。默认为True。
    
    Returns:
        str: 标准化后的URL
        
    Examples:
        >>> normalize_url_params("https://example.com?c=3&a=1&b=2&a=4")
        'https://example.com?c=3&a=4&b=2'
        
        >>> normalize_url_params("https://example.com?c=3&a=1&b=2&a=4", sort_params=True)
        'https://example.com?a=4&b=2&c=3'
    """
    if not url:
        return url
    
    parsed_url = urlparse(url)
    if not parsed_url.query:
        return url
    
    params = parse_qsl(parsed_url.query, keep_blank_values=True)
    
    # 去除重复参数
    if keep_last:
        unique_params = {}
        for key, value in params:
            unique_params[key] = value
        final_params = list(unique_params.items())
    else:
        seen_keys = set()
        final_params = []
        for key, value in params:
            if key not in seen_keys:
                final_params.append((key, value))
                seen_keys.add(key)
    
    # 可选排序
    if sort_params:
        final_params.sort(key=lambda x: x[0])
    
    # 重建URL
    new_query = urlencode(final_params, doseq=False)
    new_parsed_url = parsed_url._replace(query=new_query)
    return urlunparse(new_parsed_url)


if __name__ == "__main__":
    # 测试用例
    test_urls = [
        "https://example.com?a=1&b=2&a=3&c=4",
        "https://example.com/path?name=张三&age=25&name=李四&city=北京",
        "http://test.com?x=1&y=2&z=3&x=4&y=5",
        "https://example.com?single=value",
        "https://example.com",
        "https://example.com?empty=&duplicate=1&duplicate=2&empty=",
    ]
    
    print("=== 去除重复参数测试 ===")
    for url in test_urls:
        print(f"原始URL: {url}")
        result = remove_duplicate_params(url)
        print(f"处理后: {result}")
        
        duplicates = get_duplicate_params(url)
        if duplicates:
            print(f"重复参数: {duplicates}")
        else:
            print("无重复参数")
        print("-" * 50)
    
    print("\n=== 标准化URL参数测试 ===")
    test_url = "https://example.com?c=3&a=1&b=2&a=4&d=5"
    print(f"原始URL: {test_url}")
    print(f"去重不排序: {normalize_url_params(test_url)}")
    print(f"去重并排序: {normalize_url_params(test_url, sort_params=True)}")
    print(f"保留第一个值: {normalize_url_params(test_url, keep_last=False)}")