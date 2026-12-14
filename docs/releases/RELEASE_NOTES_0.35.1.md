# 续笔 0.35.1

- 修复缓存命中时低估费用的问题。DSH 单独返回普通输入和缓存读取，估算费用时不再从普通输入扣减缓存读取量。面板的输入总数包含缓存读取和写入。历史费用保持原值。
- 修复快速退出时可能漏记最后几次调用和采纳的问题。续笔会尽快在后台保存，卸载时也会提交待写记录。写入失败时仍会延迟重试。强制结束进程仍可能打断写入。
- 保存时机依据 [Node.js 定时器文档](https://nodejs.org/api/timers.html#timeoutunref)。旧版的定时器调用了 `unref()`，进程可能在两秒的等待期内退出。
- 计数依据为 @deepseek-ai/dsh-token-meter 0.3.0-rc.1 的 `usageTokens()` 和 @deepseek-ai/dsh-llm-deepseek 0.3.0-rc.1 的 `translate()`。费率依据为 [DeepSeek 公开价格表](https://api-docs.deepseek.com/quick_start/pricing/)。
