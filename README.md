# 对话 23｜成渝租房同类对照：挂牌、成交与看不见的房况

- 在线页面：https://wulinjun007.github.io/chat-23-chengyu-rent-compare/
- 完整报告：[report.md](report.md)（十节：需求、分层思维、GitHub 仓库、第一性原理、建站、100×、HMI 风险、心智模型、去 AI 味、验证）
- 交互工具：同类房源对照器（单价、让价估算、同类中位偏离、13 项房况核验清单、CSV 导入导出）
- 视觉风格：户型图·硫酸纸描图

## 本地运行

直接用浏览器打开 index.html 即可，无需安装依赖。

## 测试

```bash
node tests/core.test.js          # 核心逻辑单元测试
# 交互测试需 Playwright：tests/ui.interact.mjs 导出一个接收 page 的函数
```

## 说明

- 页面里 3 张照片为 AI 生成，已在图注标明；为了用 GitHub API 推送，图片以内嵌方式写进 index.html，assets/ 目录未入库。
- 示例房源是虚构数据。对话里的区域均价未独立核验；让价默认 2.65% 取自已核对的公开报告，对话原用 6%。
- 对话来的内容标「来源：用户 Grok 对话，未独立核验」；阈值是建议值，推断已标注。试跑脚本和输出在 trials/。
- 代码以 MIT 许可发布；第三方仓库信息仅为引用。
