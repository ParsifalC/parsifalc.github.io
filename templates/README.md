# 阅览室写作模板

复制 [article.md](article.md) 或 [article.html](article.html)，改名为 `my-essay.md` 或 `my-essay.html`。把示例问题换成正文，按需增删章节。

保留一个一级标题作为篇名。二级标题自动生成目录，三级标题只在正文显示。短随笔可以只写篇名和段落。站点自动计算阅读时长。

## 登记文章

构建时会复制整个 `docs/` 目录。定稿后将文章放进 `docs/`，配图放进 `docs/my-essay/`。在 [docs/writing.json](../docs/writing.json) 的数组里添加一项，用逗号与相邻项隔开。

```json
{
  "slug": "my-essay",
  "file": "my-essay.md",
  "date": "2026-12-15",
  "summary": "A concise English summary of the essay.",
  "zh": {
    "file": "我的随笔.md",
    "summary": "用一两句话写出这篇文章想回答的问题。"
  }
}
```

`slug` 是唯一的网址标识，使用小写英文字母、数字和连字符。顶层 `file` / `summary` 作为默认（英文）版本，可选的 `zh` 字段用于挂载中文版本（两者均可为 `.md` 或 `.html`，文件名支持中文）。把 `date` 换成文章日期，日期最新的一篇会出现在阅览室首页。`summary` 同时显示在推荐位和文章标题下方。

运行 `npm run dev` 后打开 [本地预览](http://127.0.0.1:4173/writing/my-essay/)。发布时，在 [sitemap.xml](../sitemap.xml) 中照已有文章的格式加入 `https://izmw.me/writing/my-essay/`。两处网址里的 `my-essay` 都换成实际的 `slug`。

## 可选插图

正文图片支持点击放大。要添加和首篇文章一样的全景图入口，把下面这段放在一级标题之后。两种格式都能用。

```html
<a class="overview" href="./my-essay/map.webp">
  <img src="./my-essay/map.webp" alt="">
  <span>全景图标题 <small>时间范围或图注</small></span>
</a>
```

写 Markdown 时，用 Mermaid 代码块画流程图，构建时会自动生成适配夜间配色的插图。

````markdown
```mermaid
graph LR
    A[观察] --> B[假设] --> C[验证]
```
````
