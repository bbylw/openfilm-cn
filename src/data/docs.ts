export type DocSectionId = "basics" | "reference" | "community";

export type DocSection = {
  id: DocSectionId;
  label: string;
  latin: string;
};

export type DocEntry = {
  slug: string;
  nav: string;
  title: string;
  description: string;
  section: DocSectionId;
  read: string;
};

export const DOC_SECTIONS: DocSection[] = [
  { id: "basics", label: "入门", latin: "START HERE" },
  { id: "reference", label: "参考", latin: "REFERENCE" },
  { id: "community", label: "社区", latin: "COMMUNITY" },
];

export const DOCS: DocEntry[] = [
  {
    slug: "overview",
    nav: "概览",
    title: "OpenFilm：把编程智能体变成视频智能体",
    description: "了解 OpenFilm 的定位、工作原理、四个编辑器与开放格式。",
    section: "basics",
    read: "3 分钟",
  },
  {
    slug: "quickstart",
    nav: "快速开始",
    title: "四步，做出你的第一部影片",
    description: "安装技能、对智能体说一句话、在 Studio 里修改，再渲染成 MP4。",
    section: "basics",
    read: "4 分钟",
  },
  {
    slug: "studio",
    nav: "Studio 编辑器",
    title: "Studio：看片，也亲手改片",
    description: "素材、图层、预览、检查器与时间线，以及改动如何写回 film.html。",
    section: "basics",
    read: "5 分钟",
  },
  {
    slug: "editors",
    nav: "四个编辑器",
    title: "同一部片子，四种看它的方式",
    description: "放映、剪辑、画布、调色，以及共享素材库与数字人工作台。",
    section: "basics",
    read: "4 分钟",
  },
  {
    slug: "film-format",
    nav: "影片格式",
    title: "一部片子，就是一个带 film.html 的文件夹",
    description: "轨道、片段、页面、frame(t)、overrides，以及影片规范的要点。",
    section: "reference",
    read: "9 分钟",
  },
  {
    slug: "cli",
    nav: "命令行",
    title: "命令行：open、look、render、media get",
    description: "用 npx openfilm 打开项目、检查画面、渲染 MP4 与获取媒体。",
    section: "reference",
    read: "4 分钟",
  },
  {
    slug: "agent-manual",
    nav: "智能体手册",
    title: "智能体做片前读什么",
    description: "给编程智能体的工作约定：项目结构、时间线写法、镜头页面与指向定位。",
    section: "reference",
    read: "10 分钟",
  },
  {
    slug: "faq",
    nav: "常见问题",
    title: "安装、使用与导出时最容易遇到的问题",
    description: "Node 版本、ffmpeg、Studio 打不开、渲染失败、MCP 连接等常见问题。",
    section: "reference",
    read: "4 分钟",
  },
  {
    slug: "community",
    nav: "分享到社区",
    title: "把成片、技能与插件分享给所有人",
    description: "社区主页、能分享什么、审核流程、版本更新与撤回。",
    section: "community",
    read: "5 分钟",
  },
  {
    slug: "skills",
    nav: "写技能",
    title: "写一个技能，教智能体拍一类片子",
    description: "SKILL.md 的五段写法、folder 结构、命名与一条好句子的标准。",
    section: "community",
    read: "6 分钟",
  },
  {
    slug: "plugins",
    nav: "写插件",
    title: "用普通文件夹扩展 OpenFilm",
    description: "plugin.json、工作台页面、技能、MCP 连接器与快捷键。",
    section: "community",
    read: "8 分钟",
  },
  {
    slug: "licensing",
    nav: "许可与署名",
    title: "代码、成片与素材，各有一条许可规则",
    description: "开源代码、CC BY 4.0 成片、CC0 素材，以及生成内容与署名要求。",
    section: "community",
    read: "4 分钟",
  },
];

export function getDoc(slug: string) {
  return DOCS.find((doc) => doc.slug === slug);
}

export function getDocSection(id: DocSectionId) {
  return DOC_SECTIONS.find((section) => section.id === id);
}

export function getDocNeighbours(slug: string) {
  const index = DOCS.findIndex((doc) => doc.slug === slug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? DOCS[index - 1] : null,
    next: index < DOCS.length - 1 ? DOCS[index + 1] : null,
  };
}
