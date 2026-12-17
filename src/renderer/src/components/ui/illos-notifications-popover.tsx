// Notifications bell with a popover inbox: new and earlier notifications, an unread count, mark one or all as read.
// The panel is portaled and positioned against the bell so it stays clear of the sidebar clip at every scale.
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type InboxNotification = {
  id: string;
  title: string;
  detail: string;
  time: string;
  icon?: ReactNode;
  unread?: boolean;
};

export type IllosNotificationsPopoverProps = {
  defaultItems?: InboxNotification[];
  /** Live notifications from the app. Read state stays local to the popover. */
  items?: InboxNotification[];
  defaultOpen?: boolean;
  /** Called when a notification is clicked; it is marked as read first. */
  onOpenItem?: (item: InboxNotification) => void;
  onMarkAllRead?: () => void;
  /** The illustration's accent and the glow around it, Illos teal by default. Any colour, e.g. "var(--color-primary)". */
  accent?: string;
  className?: string;
  /** Where the inbox panel opens from the bell. The sidebar uses top-start. */
  placement?: "bottom-end" | "top-start";
};

const ITEMS: InboxNotification[] = [
  {
    id: "c1",
    title: "New comment on Homepage brief",
    detail: "“Can we try the darker hero?”",
    time: "2m",
    icon: <Icon name="Comment01" />,
    unread: true,
  },
  {
    id: "i1",
    title: "Invoice paid",
    detail: "INV-0042, $480.00",
    time: "1h",
    icon: <Icon name="Invoice01" />,
    unread: true,
  },
  {
    id: "m1",
    title: "New member joined",
    detail: "Designer, from your invite link",
    time: "3h",
    icon: <Icon name="UserAdd01" />,
  },
  { id: "d1", title: "Deploy is live", detail: "fix-auth to Production", time: "5h", icon: <Icon name="Rocket01" /> },
  { id: "u1", title: "Usage passed 80%", detail: "Requests this month", time: "1d", icon: <Icon name="Alert01" /> },
];

export function IllosNotificationsPopover({
  defaultItems = ITEMS,
  items: controlledItems,
  defaultOpen = false,
  onOpenItem,
  onMarkAllRead,
  accent,
  className,
  placement = "bottom-end",
}: IllosNotificationsPopoverProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusPanel = useRef(false);
  const listItems = controlledItems ?? defaultItems;
  const [open, setOpen] = useState(defaultOpen);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});
  // What counts as new is fixed when the popover opens, so a row you read stays where it is until next time.
  const [fresh, setFresh] = useState(() => new Set(listItems.filter((i) => i.unread).map((i) => i.id)));
  const [announce, setAnnounce] = useState("");

  const isUnread = (item: InboxNotification) => Boolean(item.unread) && !readIds.has(item.id);
  const unread = listItems.filter(isUnread).length;
  const newItems = listItems.filter((i) => fresh.has(i.id));
  const earlier = listItems.filter((i) => !fresh.has(i.id));

  const show = () => {
    setFresh(new Set(listItems.filter(isUnread).map((i) => i.id)));
    focusPanel.current = true;
    setOpen(true);
  };
  const hide = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  // Portaled fixed placement keeps the inbox clear of the sidebar's clipping
  // and anchored to the bell at every interface scale.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const anchor = triggerRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const rawZoom = parseFloat(
        getComputedStyle(document.documentElement).zoom ||
          document.documentElement.style.zoom ||
          "1",
      );
      const zoom = Number.isFinite(rawZoom) && rawZoom > 0 ? rawZoom : 1;
      const viewportW = window.innerWidth / zoom;
      const viewportH = window.innerHeight / zoom;
      const width = Math.min(376, Math.max(260, viewportW - 16));
      const gap = 8;
      if (placement === "top-start") {
        const left = Math.min(Math.max(8, rect.left / zoom), Math.max(8, viewportW - width - 8));
        const bottom = (window.innerHeight - rect.top) / zoom + gap;
        const available = Math.max(200, rect.top / zoom - gap - 12);
        setPanelStyle({
          left: `${left}px`,
          bottom: `${bottom}px`,
          width: `${width}px`,
          maxHeight: `min(42rem, ${available}px)`,
        });
      } else {
        const left = Math.min(Math.max(8, rect.right / zoom - width), Math.max(8, viewportW - width - 8));
        const top = rect.bottom / zoom + gap;
        const available = Math.max(200, viewportH - top - 12);
        setPanelStyle({
          left: `${left}px`,
          top: `${top}px`,
          width: `${width}px`,
          maxHeight: `min(42rem, ${available}px)`,
        });
      }
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, placement]);

  useEffect(() => {
    if (!open) return;
    if (focusPanel.current) panelRef.current?.focus();
    focusPanel.current = false;
    const away = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target) && !panelRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const read = (item: InboxNotification) => {
    setReadIds((all) => {
      const next = new Set(all);
      next.add(item.id);
      return next;
    });
    onOpenItem?.(item);
  };
  const readAll = () => {
    setReadIds(new Set(listItems.map((i) => i.id)));
    setAnnounce("All notifications marked as read");
    onMarkAllRead?.();
  };

  const row = (item: InboxNotification) => {
    const unreadRow = isUnread(item);
    const timeText = item.time === "now" ? "just now" : `${item.time} ago`;
    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() => read(item)}
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors duration-150 hover:bg-muted/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-card text-muted-foreground shadow-[0_0_0_1px_var(--color-border)]">
            {item.icon}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className={cx("truncate text-sm font-medium", unreadRow ? "text-foreground" : "text-foreground/70")}>
              {item.title}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {item.detail}, {timeText}
            </span>
          </span>
          <span
            aria-hidden="true"
            className={cx(
              "size-2 shrink-0 rounded-full transition-[opacity,scale] duration-200 motion-reduce:transition-none",
              unreadRow ? "bg-[var(--illos-accent)]" : "scale-50 opacity-0",
            )}
          />
          {unreadRow && <span className="sr-only">Unread</span>}
        </button>
      </li>
    );
  };

  const label = (text: string) => <h3 className="px-2 pt-3 pb-1 text-xs font-medium text-muted-foreground">{text}</h3>;

  return (
    <div
      ref={rootRef}
      style={accent ? ({ "--illos-accent": accent } as CSSProperties) : undefined}
      className={cx(ROLE_VARS, "relative inline-flex", className)}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? hide(false) : show())}
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        className={cx(
          "relative grid size-10 place-items-center rounded-full text-foreground transition-[background-color,scale] duration-150 before:absolute before:-inset-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.96]",
          open && "bg-muted",
        )}
      >
        <Icon name="Notification01" className="size-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums shadow-[0_0_0_2px_var(--color-card)]">
            {unread}
          </span>
        )}
      </button>

      {open &&
        createPortal(
        <div
          ref={panelRef}
          id={`${id}-panel`}
          role="dialog"
          aria-labelledby={`${id}-title`}
          tabIndex={-1}
          onKeyDown={(e) => e.key === "Escape" && hide(true)}
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null;
            if (next && !rootRef.current?.contains(next) && !panelRef.current?.contains(next)) setOpen(false);
          }}
          style={{ ...panelStyle, ...(accent ? ({ "--illos-accent": accent } as CSSProperties) : {}) }}
          className={cx(
            ROLE_VARS,
            "fixed z-[95] flex w-[min(23.5rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl bg-card text-card-foreground outline-none",
            placement === "top-start" ? "origin-bottom-left" : "origin-top-right",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_4px_8px_-2px_rgb(0_0_0/0.06),0_24px_48px_-12px_rgb(0_0_0/0.22)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_24px_48px_-12px_rgb(0_0_0/0.6)]",
            "transition-[opacity,scale] duration-150 ease-out starting:scale-[0.97] starting:opacity-0 motion-reduce:transition-none",
          )}
        >
          <div className="flex h-12 shrink-0 items-center justify-between gap-3 pr-2 pl-4">
            <h2 id={`${id}-title`} className="flex items-center gap-2 text-sm font-medium">
              Notifications
              {unread > 0 && (
                <span className="rounded-full bg-muted px-1.5 text-xs leading-5 text-muted-foreground tabular-nums">
                  {unread} new
                </span>
              )}
            </h2>
            <button
              type="button"
              onClick={readAll}
              disabled={!unread}
              className="relative inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors duration-150 before:absolute before:-inset-y-1.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:text-muted-foreground disabled:hover:bg-transparent"
            >
              <Icon name="TickDouble01" className="size-4" />
              Mark all read
            </button>
          </div>

          <div className="min-h-0 overflow-y-auto overscroll-contain px-2 pb-2">
            {newItems.length > 0 && (
              <section aria-label="New">
                {label("New")}
                <ul>{newItems.map(row)}</ul>
              </section>
            )}

            {newItems.length === 0 && earlier.length === 0 ? (
              <div className="px-4 py-7 text-center">
                <p className="text-sm font-medium">{unread ? "That's everything new" : "You're all caught up"}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Playback updates and app news show up here.
                </p>
              </div>
            ) : null}

            {earlier.length > 0 && (
              <section aria-label="Earlier">
                {label("Earlier")}
                <ul>{earlier.map(row)}</ul>
              </section>
            )}
          </div>
        </div>,
        document.body,
      )}
      <p role="status" className="sr-only">
        {announce}
      </p>
    </div>
  );
}

export default IllosNotificationsPopover;

/** The illustration's colour roles, taken from your theme tokens so it follows light and dark. `--illos-accent` is
 * its one colour of its own (teal, also the unread dots): the `accent` prop recolours
 * the illustration, the dots and the glow around it. */
const ROLE_VARS =
  "[--illos-accent:#1daf9c] dark:[--illos-accent:#3fdec9] [--illos-ground:var(--color-card)] [--illos-ink:var(--color-card-foreground)] [--illos-if-raised:var(--color-card)] [--illos-if-surface:color-mix(in_oklab,var(--color-muted)_70%,var(--color-card))] [--illos-if-line:color-mix(in_oklab,var(--color-foreground)_16%,var(--color-card))] [--illos-if-muted:color-mix(in_oklab,var(--color-muted-foreground)_85%,var(--color-card))] [--illos-if-bar:color-mix(in_oklab,var(--color-foreground)_8%,var(--color-card))] [--illos-if-cursor:var(--color-card)] [--illos-if-cursor-edge:var(--color-foreground)] dark:[--illos-if-cursor:var(--color-foreground)] dark:[--illos-if-cursor-edge:var(--color-background)] [--well-glow:34%] dark:[--well-glow:16%]";

// Icons from the Hugeicons free set (MIT), stroke-rounded.
const ICONS = {
  Notification01: `<path d="M15.5 18C15.5 19.933 13.933 21.5 12 21.5C10.067 21.5 8.5 19.933 8.5 18"/><path d="M19.2311 18H4.76887C3.79195 18 3 17.208 3 16.2311C3 15.762 3.18636 15.3121 3.51809 14.9803L4.12132 14.3771C4.68393 13.8145 5 13.0514 5 12.2558V9.5C5 5.63401 8.13401 2.5 12 2.5C15.866 2.5 19 5.634 19 9.5V12.2558C19 13.0514 19.3161 13.8145 19.8787 14.3771L20.4819 14.9803C20.8136 15.3121 21 15.762 21 16.2311C21 17.208 20.208 18 19.2311 18Z"/>`,
  TickDouble01: `<path d="M3 13.3333C3 13.3333 4.5 14 6.5 17C6.5 17 6.78485 16.5192 7.32133 15.7526M17 6C14.7085 7.14577 12.3119 9.55181 10.3879 11.8223"/><path d="M8 13.3333C8 13.3333 9.5 14 11.5 17C11.5 17 17 8.5 22 6"/>`,
  Comment01: `<path d="M8 13.5H16M8 8.5H12"/><path d="M6.09881 19C4.7987 18.8721 3.82475 18.4816 3.17157 17.8284C2 16.6569 2 14.7712 2 11V10.5C2 6.72876 2 4.84315 3.17157 3.67157C4.34315 2.5 6.22876 2.5 10 2.5H14C17.7712 2.5 19.6569 2.5 20.8284 3.67157C22 4.84315 22 6.72876 22 10.5V11C22 14.7712 22 16.6569 20.8284 17.8284C19.6569 19 17.7712 19 14 19C13.4395 19.0125 12.9931 19.0551 12.5546 19.155C11.3562 19.4309 10.2465 20.0441 9.14987 20.5789C7.58729 21.3408 6.806 21.7218 6.31569 21.3651C5.37769 20.6665 6.29454 18.5019 6.5 17.5"/>`,
  Invoice01: `<path d="M4 18.6458V8.05426C4 5.20025 4 3.77325 4.87868 2.88663C5.75736 2 7.17157 2 10 2H14C16.8284 2 18.2426 2 19.1213 2.88663C20 3.77325 20 5.20025 20 8.05426V18.6458C20 20.1575 20 20.9133 19.538 21.2108C18.7831 21.6971 17.6161 20.6774 17.0291 20.3073C16.5441 20.0014 16.3017 19.8485 16.0325 19.8397C15.7417 19.8301 15.4949 19.9768 14.9709 20.3073L13.06 21.5124C12.5445 21.8374 12.2868 22 12 22C11.7132 22 11.4555 21.8374 10.94 21.5124L9.02913 20.3073C8.54415 20.0014 8.30166 19.8485 8.03253 19.8397C7.74172 19.8301 7.49493 19.9768 6.97087 20.3073C6.38395 20.6774 5.21687 21.6971 4.46195 21.2108C4 20.9133 4 20.1575 4 18.6458Z"/><path d="M11 11H8"/><path d="M14 7L8 7"/>`,
  UserAdd01: `<path d="M3 20.5002C3.28417 16.8058 6.3 13.7193 10.0008 13.5379C10.3134 13.5226 10.6446 13.5097 11 13.5L11.995 13.5663C12.6939 13.6129 13.3665 13.7543 14 13.9777"/><path d="M18 15.5V21.5M21 18.5L15 18.5"/><circle cx="11" cy="6.5" r="4"/>`,
  Rocket01: `<path d="M6.21875 11.618L3.31189 11.2378C2.71644 11.1606 2.31883 10.5841 2.58348 10.0458C3.42523 8.33365 5.6195 6.35437 9.73988 6.68079M6.21875 11.618C7.27445 9.85426 8.57175 8.00435 9.73988 6.68079M6.21875 11.618L11.882 17.2812M9.73988 6.68079C13.4105 2.58986 17.1745 1.728 19.5937 2.06685C20.5508 2.2009 21.2991 2.94917 21.4332 3.90626C21.772 6.32551 20.9101 10.0895 16.8192 13.7601M11.882 17.2812L12.2622 20.1881C12.3394 20.7836 12.9159 21.1812 13.4542 20.9165C15.1664 20.0748 17.1456 17.8805 16.8192 13.7601M11.882 17.2812C13.6457 16.2255 15.4956 14.9282 16.8192 13.7601"/><path d="M17.5 8C17.5 6.89543 16.6046 6 15.5 6C14.3954 6 13.5 6.89543 13.5 8C13.5 9.10457 14.3954 10 15.5 10C16.6046 10 17.5 9.10457 17.5 8Z"/><path d="M4 22L8 18M4 17L5.5 15.5"/>`,
  Alert01: `<path d="M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z"/><path d="M12 17V13"/><path d="M12 9.25H12.125M12.25 9.25C12.25 9.11193 12.1381 9 12 9C11.8619 9 11.75 9.11193 11.75 9.25C11.75 9.38807 11.8619 9.5 12 9.5C12.1381 9.5 12.25 9.38807 12.25 9.25Z"/>`,
} as const;

function Icon({ name, className }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cx("size-4 shrink-0", className)}
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}
