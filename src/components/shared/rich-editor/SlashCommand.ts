import { Extension } from "@tiptap/core";
import Suggestion from "@tiptap/suggestion";
import type { SuggestionOptions } from "@tiptap/suggestion";
import type { SlashCommandItem } from "./SlashCommandList";

const ALL_COMMANDS: Omit<SlashCommandItem, "command">[] = [
  { title: "AI 润色",    description: "一键改写，提升表达质量",        icon: "✨", group: "核心动作" },
  { title: "AI Copilot", description: "打开助手，选择改写策略",        icon: "💬", group: "核心动作" },
  { title: "更有冲击力", description: "强力动词·突出成就影响",          icon: "⚡", group: "Copilot 快捷" },
  { title: "量化成就",   description: "添加数字指标",                   icon: "📊", group: "Copilot 快捷" },
  { title: "STAR 格式",  description: "情境-任务-行动-结果",            icon: "⭐", group: "Copilot 快捷" },
  { title: "去 AI 味",   description: "删除空洞套话·自然表达",          icon: "🧹", group: "Copilot 快捷" },
  { title: "ATS 优化",   description: "关键词优化·通过筛选",            icon: "🎯", group: "Copilot 快捷" },
];

const COMMAND_EVENT_MAP: Record<string, string> = {
  "AI 润色":    "hotkey-ai-polish",
  "AI Copilot": "hotkey-ai-copilot",
  "更有冲击力": "hotkey-ai-copilot",
  "量化成就":   "hotkey-ai-copilot",
  "STAR 格式":  "hotkey-ai-copilot",
  "去 AI 味":   "hotkey-ai-copilot",
  "ATS 优化":   "hotkey-ai-copilot",
};

export interface SlashCommandOptions {
  suggestion: Omit<SuggestionOptions<SlashCommandItem>, "editor">;
}

export const SlashCommand = Extension.create<SlashCommandOptions>({
  name: "slashCommand",

  addOptions() {
    return {
      suggestion: {
        char: "/",
        startOfLine: false,
        command: ({ editor, range, props }) => {
          props.command({ editor, range });
        },
        items: ({ query }: { query: string }) => {
          const q = query.toLowerCase();
          return ALL_COMMANDS.filter(
            (cmd) =>
              cmd.title.toLowerCase().includes(q) ||
              cmd.description.toLowerCase().includes(q)
          )
            .slice(0, 8)
            .map((cmd) => ({
              ...cmd,
              command: ({ editor, range }: { editor: any; range: any }) => {
                editor.chain().focus().deleteRange(range).run();
                document.dispatchEvent(
                  new CustomEvent(COMMAND_EVENT_MAP[cmd.title] ?? "hotkey-ai-copilot")
                );
              },
            }));
        },
        render: () => ({ onStart: () => {}, onUpdate: () => {}, onKeyDown: () => false, onExit: () => {} }),
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ];
  },
});
