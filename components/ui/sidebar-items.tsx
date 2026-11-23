"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRender } from "@base-ui/react/use-render";
import {
  IconChevronRight,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
} from "@tabler/icons-react";
import {
  cn,
  EASE_OUT,
  SidebarContext,
  useSidebarContext,
  itemBaseClasses,
  itemInactiveClasses,
  itemActiveClasses,
  activePillClasses,
  FadingLabel,
  ActivePill,
  type SidebarHeaderProps,
  type SidebarNavProps,
  type SidebarSectionProps,
  type SidebarItemProps,
  type SidebarNestedProps,
  type SidebarFooterProps,
  type SidebarToggleProps,
} from "./sidebar-context";

export const SidebarToggle = React.forwardRef<HTMLButtonElement, SidebarToggleProps>(
  ({ className, children, collapsed: collapsedProp, onToggle, ...props }, ref) => {
    const ctx = React.useContext(SidebarContext);
    const usesContext = ctx?.variant === "collapsible";
    const collapsed = usesContext ? ctx!.collapsed : collapsedProp;
    const toggle = usesContext ? ctx!.toggleCollapsed : onToggle;

    if (collapsed === undefined || !toggle) return null;

    return (
      <button
        ref={ref}
        type="button"
        data-slot="sidebar-toggle"
        data-collapsed={collapsed ? "true" : "false"}
        onClick={toggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-[var(--primitive-radius-control-sm,0.625rem)] outline-none",
          "text-[var(--muted-foreground)]",
          "hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] hover:text-[var(--foreground)]",
          "focus-visible:ring-2 focus-visible:ring-[color:var(--primitive-ring,color-mix(in_srgb,var(--foreground)_45%,transparent))] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
          "[transition:transform_120ms_cubic-bezier(0.23,1,0.32,1),color_150ms_ease,background-color_150ms_ease]",
          "active:[transform:scale(0.96)] motion-reduce:active:[transform:none]",
          className
        )}
        {...props}
      >
        {typeof children === "function"
          ? children({ collapsed })
          : (children ??
            (collapsed ? (
              <IconLayoutSidebarLeftExpand className="size-[17px]" stroke={1.75} />
            ) : (
              <IconLayoutSidebarLeftCollapse className="size-[17px]" stroke={1.75} />
            )))}
      </button>
    );
  }
);
SidebarToggle.displayName = "SidebarToggle";

export const SidebarHeader = React.forwardRef<HTMLDivElement, SidebarHeaderProps>(
  ({ className, children, onClick, ...props }, ref) => {
    const { collapsed, variant, toggleCollapsed } = useSidebarContext();
    const isCollapsible = variant === "collapsible";

    const visibleChildren = collapsed
      ? React.Children.toArray(children).filter(
          (child) => !(React.isValidElement(child) && child.type === SidebarToggle)
        )
      : children;

    return (
      <div
        ref={ref}
        data-slot="sidebar-header"
        data-collapsed={collapsed ? "true" : "false"}
        role={collapsed && isCollapsible ? "button" : undefined}
        tabIndex={collapsed && isCollapsible ? 0 : undefined}
        aria-label={collapsed && isCollapsible ? "Expand sidebar" : undefined}
        onClick={(e) => {
          onClick?.(e);
          if (collapsed && isCollapsible) toggleCollapsed();
        }}
        onKeyDown={(e) => {
          if (collapsed && isCollapsible && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            toggleCollapsed();
          }
        }}
        className={cn(
          "flex shrink-0 items-center",
          collapsed
            ? cn(
                "flex-col justify-center gap-2 px-0 py-3",
                isCollapsible &&
                  cn(
                    "cursor-pointer select-none outline-none rounded-[var(--primitive-radius-item,0.625rem)]",
                    "[transition:background-color_150ms_cubic-bezier(0.23,1,0.32,1),transform_120ms_cubic-bezier(0.23,1,0.32,1)]",
                    "hover:bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)]",
                    "focus-visible:ring-2 focus-visible:ring-[color:var(--primitive-ring,color-mix(in_srgb,var(--foreground)_45%,transparent))] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
                    "active:[transform:scale(0.97)] motion-reduce:active:[transform:none]"
                  )
              )
            : "h-[52px] gap-2.5 px-[18px]",
          className
        )}
        {...props}
      >
        {visibleChildren}
      </div>
    );
  }
);
SidebarHeader.displayName = "SidebarHeader";

export const SidebarNav = React.forwardRef<HTMLDivElement, SidebarNavProps>(
  ({ className, children, ...props }, ref) => {
    const { navId } = useSidebarContext();
    return (
      <div
        ref={ref}
        id={navId}
        data-slot="sidebar-nav"
        className={cn("min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain py-2", className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
SidebarNav.displayName = "SidebarNav";

export const SidebarSection = React.forwardRef<HTMLDivElement, SidebarSectionProps>(
  ({ className, label, children, ...props }, ref) => {
    const { collapsed } = useSidebarContext();
    return (
      <div ref={ref} data-slot="sidebar-section" role="group" aria-label={label} className={cn("py-1", className)} {...props}>
        {label && (
          <div className="flex h-[26px] items-end px-[18px] pb-1.5">
            <FadingLabel
              show={!collapsed}
              className="text-[10.5px] font-medium uppercase leading-none tracking-[0.08em] text-[var(--muted-foreground)] whitespace-nowrap"
            >
              {label}
            </FadingLabel>
          </div>
        )}
        <div className="flex flex-col gap-px px-2">{children}</div>
      </div>
    );
  }
);
SidebarSection.displayName = "SidebarSection";

export const SidebarItem = React.forwardRef<HTMLButtonElement, SidebarItemProps>(
  ({ className, icon, active = false, href, external = false, badge, asChild = false, children, disabled, ...props }, ref) => {
    const { collapsed, navId } = useSidebarContext();
    const composedClassName = cn(itemBaseClasses, active ? itemActiveClasses : itemInactiveClasses, className);
    const title = collapsed && typeof children === "string" ? children : undefined;
    const asChildElement = asChild && React.isValidElement(children) ? children : null;

    const asChildRendered = useRender({
      enabled: Boolean(asChildElement),
      ref: ref as React.Ref<HTMLElement>,
      render: asChildElement ?? undefined,
      props: {
        "data-slot": "sidebar-item",
        "data-active": active ? "true" : undefined,
        "aria-current": active ? "page" : undefined,
        title,
        className: composedClassName,
        ...props,
      },
    });

    if (asChildRendered) return asChildRendered;

    const content = (
      <>
        {active ? <ActivePill navId={navId} /> : null}
        {icon ? (
          <span
            data-slot="sidebar-item-icon"
            className={cn(
              "relative z-10 flex size-5 shrink-0 items-center justify-center",
              active
                ? "text-[var(--foreground)]"
                : "text-[var(--muted-foreground)] transition-colors duration-150 group-hover/sidebar-item:text-[var(--foreground)]"
            )}
          >
            {icon}
          </span>
        ) : null}
        <FadingLabel show={!collapsed} className="relative z-10 min-w-0 flex-1 truncate text-left">
          {children}
        </FadingLabel>
        {badge ? (
          <FadingLabel show={!collapsed} className="relative z-10 flex shrink-0 items-center">
            {badge}
          </FadingLabel>
        ) : null}
      </>
    );

    if (href) {
      if (!external && href.startsWith("/")) {
        const anchorProps = props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>;
        return (
          <Link
            ref={ref as unknown as React.Ref<HTMLAnchorElement>}
            data-slot="sidebar-item"
            data-active={active ? "true" : undefined}
            aria-current={active ? "page" : undefined}
            href={href}
            prefetch={true}
            title={title}
            className={composedClassName}
            {...anchorProps}
          >
            {content}
          </Link>
        );
      }
      return (
        <a
          ref={ref as unknown as React.Ref<HTMLAnchorElement>}
          data-slot="sidebar-item"
          data-active={active ? "true" : undefined}
          aria-current={active ? "page" : undefined}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          title={title}
          className={composedClassName}
          {...(props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        ref={ref}
        type="button"
        data-slot="sidebar-item"
        data-active={active ? "true" : undefined}
        aria-current={active ? "page" : undefined}
        disabled={disabled}
        title={title}
        className={composedClassName}
        {...props}
      >
        {content}
      </button>
    );
  }
);
SidebarItem.displayName = "SidebarItem";

export const SidebarNested = React.forwardRef<HTMLDivElement, SidebarNestedProps>(
  ({ icon, label, open: controlledOpen, defaultOpen = false, onOpenChange, active = false, children }, ref) => {
    const { collapsed } = useSidebarContext();
    const prefersReducedMotion = useReducedMotion();
    const reactId = React.useId();
    const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    const toggle = React.useCallback(() => {
      const next = !open;
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    }, [open, isControlled, onOpenChange]);

    const contentId = `sidebar-nested-content-${reactId}`;

    return (
      <div ref={ref} data-slot="sidebar-nested" className="flex flex-col">
        <button
          type="button"
          data-slot="sidebar-nested-trigger"
          data-open={open ? "true" : "false"}
          data-active={active ? "true" : undefined}
          aria-expanded={open}
          aria-controls={contentId}
          onClick={toggle}
          title={collapsed ? label : undefined}
          className={cn(itemBaseClasses, active && collapsed ? itemActiveClasses : itemInactiveClasses)}
        >
          {active && collapsed && <span aria-hidden="true" className={activePillClasses} />}
          {icon && (
            <span
              data-slot="sidebar-nested-icon"
              className="relative z-10 flex size-5 shrink-0 items-center justify-center text-[var(--muted-foreground)] group-hover/sidebar-item:text-[var(--foreground)] transition-colors duration-150"
            >
              {icon}
            </span>
          )}
          <FadingLabel show={!collapsed} className="relative z-10 min-w-0 flex-1 truncate text-left">
            {label}
          </FadingLabel>
          <FadingLabel show={!collapsed} className="relative z-10 flex shrink-0 items-center">
            <motion.span
              aria-hidden="true"
              animate={{ rotate: open ? 90 : 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: EASE_OUT }}
              className="flex items-center justify-center text-[var(--muted-foreground)]"
            >
              <IconChevronRight className="size-3.5" stroke={2} />
            </motion.span>
          </FadingLabel>
        </button>
        <AnimatePresence initial={false}>
          {open && !collapsed && (
            <motion.div
              id={contentId}
              data-slot="sidebar-nested-content"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: { duration: prefersReducedMotion ? 0 : 0.24, ease: EASE_OUT },
                opacity: { duration: prefersReducedMotion ? 0 : 0.16, ease: EASE_OUT },
              }}
              className="overflow-hidden"
            >
              <div className="relative ml-[21px] flex flex-col gap-px py-0.5 pl-2.5 before:absolute before:inset-y-1 before:left-0 before:w-px before:bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);
SidebarNested.displayName = "SidebarNested";

export const SidebarFooter = React.forwardRef<HTMLDivElement, SidebarFooterProps>(
  ({ className, children, ...props }, ref) => {
    const { collapsed } = useSidebarContext();
    return (
      <div
        ref={ref}
        data-slot="sidebar-footer"
        data-collapsed={collapsed ? "true" : "false"}
        className={cn(
          "flex shrink-0 items-center py-3 border-t border-[var(--border)]",
          collapsed ? "justify-center px-0" : "gap-2.5 px-[18px]",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
SidebarFooter.displayName = "SidebarFooter";
