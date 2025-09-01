from urllib.parse import urlparse, parse_qs, urlencode, urlunparse


def remove_duplicate_params(url):
    """
    去掉URL中重复的参数，保留每个参数的第一个值
    
    Args:
        url: 输入的URL字符串
    
    Returns:
        去重后的URL字符串
    """
    # 解析URL
    parsed_url = urlparse(url)
    
    # 解析查询参数
    params = parse_qs(parsed_url.query, keep_blank_values=True)
    
    # 去重：每个参数只保留第一个值
    unique_params = {}
    for key, values in params.items():
        if values:  # 如果有值
            unique_params[key] = values[0]
        else:  # 如果是空值参数
            unique_params[key] = ''
    
    # 重新构建查询字符串
    new_query = urlencode(unique_params)
    
    # 重新构建URL
    new_url = urlunparse((
        parsed_url.scheme,
        parsed_url.netloc,
        parsed_url.path,
        parsed_url.params,
        new_query,
        parsed_url.fragment
    ))
    
    return new_url


def remove_duplicate_params_keep_last(url):
    """
    去掉URL中重复的参数，保留每个参数的最后一个值
    
    Args:
        url: 输入的URL字符串
    
    Returns:
        去重后的URL字符串
    """
    # 解析URL
    parsed_url = urlparse(url)
    
    # 解析查询参数
    params = parse_qs(parsed_url.query, keep_blank_values=True)
    
    # 去重：每个参数只保留最后一个值
    unique_params = {}
    for key, values in params.items():
        if values:  # 如果有值
            unique_params[key] = values[-1]
        else:  # 如果是空值参数
            unique_params[key] = ''
    
    # 重新构建查询字符串
    new_query = urlencode(unique_params)
    
    # 重新构建URL
    new_url = urlunparse((
        parsed_url.scheme,
        parsed_url.netloc,
        parsed_url.path,
        parsed_url.params,
        new_query,
        parsed_url.fragment
    ))
    
    return new_url


def remove_duplicate_params_preserve_order(url):
    """
    去掉URL中重复的参数，保留第一次出现的参数并保持原有顺序
    
    Args:
        url: 输入的URL字符串
    
    Returns:
        去重后的URL字符串
    """
    # 解析URL
    parsed_url = urlparse(url)
    
    # 手动解析查询字符串以保持顺序
    if not parsed_url.query:
        return url
    
    # 分割参数对
    param_pairs = parsed_url.query.split('&')
    
    # 使用有序字典来保持顺序并去重
    seen_keys = set()
    unique_pairs = []
    
    for pair in param_pairs:
        if '=' in pair:
            key, value = pair.split('=', 1)
        else:
            key = pair
            value = ''
        
        # 如果这个键还没有出现过，则保留
        if key not in seen_keys:
            seen_keys.add(key)
            unique_pairs.append(pair)
    
    # 重新构建查询字符串
    new_query = '&'.join(unique_pairs)
    
    # 重新构建URL
    new_url = urlunparse((
        parsed_url.scheme,
        parsed_url.netloc,
        parsed_url.path,
        parsed_url.params,
        new_query,
        parsed_url.fragment
    ))
    
    return new_url


# 测试代码
if __name__ == "__main__":
    # 测试URL
    test_urls = [
        "https://example.com/path?param1=value1&param2=value2&param1=value3&param3=value4",
        "https://example.com/search?q=python&lang=en&q=javascript&sort=date&lang=zh",
        "https://example.com?a=1&b=2&c=3&a=4&b=5",
        "https://example.com/page?empty=&key=value&empty=test",
    ]
    
    print("测试去重URL参数的方法：\n")
    
    for url in test_urls:
        print(f"原始URL: {url}")
        print(f"保留第一个值: {remove_duplicate_params(url)}")
        print(f"保留最后一个值: {remove_duplicate_params_keep_last(url)}")
        print(f"保留原始顺序: {remove_duplicate_params_preserve_order(url)}")
        print("-" * 80)