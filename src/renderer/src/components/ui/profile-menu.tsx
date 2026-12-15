import { cloneElement, useRef, useState, type ReactElement } from 'react'
import {
  Bell,
  CircleUserRound,
  LifeBuoy,
  LogOut,
  Radio,
  RefreshCw,
  Settings
} from 'lucide-react'

import type { User } from '../../api'
import { AnchoredMenu } from './anchored-menu'

/**
 * Sign-card menu in the ReUI dropdown-menu-1 shape: grouped items with a label
 * and separators, anchored to the right of the account card.
 */
export function ProfileMenu({
  user,
  trigger,
  onProfile,
  onNowPlaying,
  onSettings,
  onUpdate,
  onNotifications,
  onSupport,
  onSignOut
}: {
  user: User
  trigger: ReactElement
  onProfile: () => void
  onNowPlaying: () => void
  onSettings: () => void
  onUpdate: () => void
  onNotifications: () => void
  onSupport: () => void
  onSignOut: () => void
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  const close = () => setOpen(false)
  const run = (action: () => void) => {
    close()
    action()
  }

  const triggerNode = cloneElement(
    trigger,
    {
      onClick: () => setOpen((value) => !value),
      className: `${(trigger.props as { className?: string }).className ?? ''}${open ? ' is-open' : ''}`,
      'aria-haspopup': 'menu',
      'aria-expanded': open
    } as Partial<typeof trigger.props>
  )

  return (
    <div className="account-menu-root" ref={wrapRef}>
      {triggerNode}
      <AnchoredMenu
        open={open}
        anchorRef={wrapRef}
        anchorSelector=".account-card"
        placement="right-end"
        label="Account menu"
        onClose={close}
        className="reui-menu--wide"
      >
        <div className="reui-menu-head">
          <span className="reui-menu-avatar">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt=""
                onError={(event) => {
                  event.currentTarget.style.visibility = 'hidden'
                }}
              />
            ) : (
              (user.global_name || user.username || 'S').slice(0, 1).toUpperCase()
            )}
          </span>
          <span className="reui-menu-head-copy">
            <strong>{user.global_name || user.username || 'Shen user'}</strong>
            <span>
              {user.username ? `@${user.username}` : 'Signed in with Discord'}
            </span>
          </span>
        </div>

        <div className="reui-menu-sep" />

        <div className="reui-menu-label">My Account</div>
        <button
          type="button"
          role="menuitem"
          className="reui-menu-item"
          onClick={() => run(onProfile)}
        >
          <CircleUserRound size={15} />
          <span>Profile</span>
        </button>
        <button
          type="button"
          role="menuitem"
          className="reui-menu-item"
          onClick={() => run(onNowPlaying)}
        >
          <Radio size={15} />
          <span>Now Playing</span>
        </button>
        <button
          type="button"
          role="menuitem"
          className="reui-menu-item"
          onClick={() => run(onSettings)}
        >
          <Settings size={15} />
          <span>Settings</span>
        </button>

        <div className="reui-menu-sep" />

        <div className="reui-menu-label">App</div>
        <button
          type="button"
          role="menuitem"
          className="reui-menu-item"
          onClick={() => run(onUpdate)}
        >
          <RefreshCw size={15} />
          <span>Update Shen</span>
        </button>
        <button
          type="button"
          role="menuitem"
          className="reui-menu-item"
          onClick={() => run(onNotifications)}
        >
          <Bell size={15} />
          <span>Notification centre</span>
        </button>
        <button
          type="button"
          role="menuitem"
          className="reui-menu-item"
          onClick={() => run(onSupport)}
        >
          <LifeBuoy size={15} />
          <span>About &amp; support</span>
        </button>

        <div className="reui-menu-sep" />

        <button
          type="button"
          role="menuitem"
          className="reui-menu-item is-danger"
          onClick={() => run(onSignOut)}
        >
          <LogOut size={15} />
          <span>Sign out</span>
        </button>
      </AnchoredMenu>
    </div>
  )
}

export default ProfileMenu
