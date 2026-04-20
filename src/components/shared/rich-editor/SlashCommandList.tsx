import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { cn } from "@/lib/utils";

export interface SlashCommandItem {
  title: string;
  description: string;
  icon: string;
  /** 可选分组标签；同一 group 的项目会被聚合，第一项前插入组标题。空值表示无分组 */
  group?: string;
  command: (props: { editor: any; range: any }) => void;
}

interface SlashCommandListProps {
  items: SlashCommandItem[];
  command: (item: SlashCommandItem) => void;
}

export interface SlashCommandListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

const SlashCommandList = forwardRef<SlashCommandListRef, SlashCommandListProps>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
      setSelectedIndex(0);
    }, [items]);

    useImperativeHandle(ref, () => ({
      onKeyDown({ event }) {
        if (event.key === "ArrowUp") {
          setSelectedIndex((i) => (i - 1 + items.length) % items.length);
          return true;
        }
        if (event.key === "ArrowDown") {
          setSelectedIndex((i) => (i + 1) % items.length);
          return true;
        }
        if (event.key === "Enter") {
          const item = items[selectedIndex];
          if (item) command(item);
          return true;
        }
        return false;
      },
    }));

    if (!items.length) return null;

    // 按顺序延续聚合：记录每一项之前是否要插入新的组标题
    let lastGroup: string | undefined = undefined;

    return (
      <div
        className={cn(
          "z-50 w-64 rounded-xl border shadow-xl overflow-hidden",
          "bg-background border-border",
          "dark:bg-neutral-900 dark:border-neutral-800"
        )}
      >
        <div className="p-1">
          {items.map((item, index) => {
            const showGroupLabel = item.group && item.group !== lastGroup;
            if (item.group) lastGroup = item.group;
            return (
              <React.Fragment key={index}>
                {showGroupLabel && (
                  <div
                    className={cn(
                      "px-3 pt-2 pb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground",
                      index > 0 && "border-t border-border/40 mt-1"
                    )}
                  >
                    {item.group}
                  </div>
                )}
                <button
                  onClick={() => command(item)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
                    index === selectedIndex
                      ? "bg-primary/10 text-primary dark:bg-primary/20"
                      : "hover:bg-muted text-foreground"
                  )}
                >
                  <span className="text-lg shrink-0 w-6 text-center">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-tight">{item.title}</p>
                    <p className="text-xs text-muted-foreground leading-tight mt-0.5 truncate">
                      {item.description}
                    </p>
                  </div>
                </button>
              </React.Fragment>
            );
          })}
        </div>
        <div className="px-3 py-1.5 border-t border-border/50 bg-muted/30">
          <p className="text-[10px] text-muted-foreground">↑↓ 选择 · Enter 确认 · Esc 关闭</p>
        </div>
      </div>
    );
  }
);

SlashCommandList.displayName = "SlashCommandList";

export default SlashCommandList;
