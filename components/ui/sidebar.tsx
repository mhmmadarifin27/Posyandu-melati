"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";
import {
  cn,
  SidebarContext,
  useResizableWidth,
  type SidebarProps,
  type SidebarContextValue,
} from "./sidebar-context";

export {
  useSidebar,
  type SidebarVariant,
  type SidebarProps,
  type SidebarHeaderProps,
  type SidebarNavProps,
  type SidebarSectionProps,
  type SidebarItemProps,
  type SidebarNestedProps,
  type SidebarFooterProps,
  type SidebarToggleProps,
} from "./sidebar-context";

export {
  SidebarHeader,
  SidebarNav,
  SidebarSection,
  SidebarItem,
  SidebarNested,
  SidebarFooter,
  SidebarToggle,
} from "./sidebar-items";

export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  (
    {
      variant = "default",
      collapsed: controlledCollapsed,
      defaultCollapsed = false,
      onCollapsedChange,
      width: widthProp = 260,
      collapsedWidth = 60,
      minWidth = 180,
      maxWidth = 400,
      className,
      children,
      "aria-label": ariaLabel = "Sidebar",
      style,
      ...props
    },
    ref
  ) => {
    const reactId = React.useId();
    const prefersReducedMotion = useReducedMotion();
    const isCollapsible = variant === "collapsible";
    const isIconRail = variant === "icon-rail";
    const isResizable = variant === "resizable";

    const [internalCollapsed, setInternalCollapsed] = React.useState(defaultCollapsed);
    const isControlled = controlledCollapsed !== undefined;
    const collapsed = isIconRail
      ? true
      : isCollapsible
      ? isControlled
        ? controlledCollapsed
        : internalCollapsed
      : false;

    const toggleCollapsed = React.useCallback(() => {
      if (!isCollapsible) return;
      const next = !collapsed;
      if (!isControlled) setInternalCollapsed(next);
      onCollapsedChange?.(next);
    }, [isCollapsible, collapsed, isControlled, onCollapsedChange]);

    const resize = useResizableWidth(widthProp, minWidth, maxWidth);
    const effectiveWidth = collapsed ? collapsedWidth : isResizable ? resize.width : widthProp;

    const ctx = React.useMemo<SidebarContextValue>(
      () => ({ variant, collapsed, toggleCollapsed, navId: `sidebar-${reactId}` }),
      [variant, collapsed, toggleCollapsed, reactId]
    );

    return (
      <SidebarContext.Provider value={ctx}>
        <nav
          data-wensity-primitive=""
          ref={ref}
          aria-label={ariaLabel}
          data-slot="sidebar"
          data-variant={variant}
          data-collapsed={collapsed ? "true" : "false"}
          data-dragging={resize.isDragging ? "true" : undefined}
          style={{
            ...style,
            width: effectiveWidth,
            flexShrink: 0,
            transition:
              resize.isDragging || prefersReducedMotion
                ? "none"
                : "width 240ms cubic-bezier(0.23,1,0.32,1)",
          }}
          className={cn(
            "relative isolate flex h-full flex-col overflow-hidden bg-[var(--background)] text-[var(--foreground)]",
            variant === "floating"
              ? "m-3 h-[calc(100%-1.5rem)] rounded-[var(--primitive-radius-surface,1rem)] border border-[var(--border)] bg-[color:var(--primitive-surface-elevated,var(--card))] [box-shadow:var(--primitive-shadow-raised,0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.12))]"
              : "border-r border-[var(--border)]",
            resize.isDragging && "select-none",
            className
          )}
          {...props}
        >
          {children}
          {isResizable && (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Resize sidebar"
              aria-valuemin={minWidth}
              aria-valuemax={maxWidth}
              aria-valuenow={Math.round(resize.width)}
              data-slot="sidebar-resize-handle"
              onPointerDown={resize.onPointerDown}
              onKeyDown={resize.onKeyDown}
              onDoubleClick={resize.reset}
              className={cn(
                "absolute inset-y-0 right-0 z-20 w-1.5 cursor-col-resize outline-none",
                "after:absolute after:inset-y-0 after:right-0 after:w-[2px] after:bg-transparent after:transition-colors after:duration-150",
                "hover:after:bg-[color-mix(in_srgb,var(--foreground)_18%,transparent)]",
                "focus-visible:after:bg-[color-mix(in_srgb,var(--foreground)_25%,transparent)]",
                resize.isDragging && "after:bg-[color-mix(in_srgb,var(--foreground)_30%,transparent)]"
              )}
            />
          )}
        </nav>
      </SidebarContext.Provider>
    );
  }
);
Sidebar.displayName = "Sidebar";
