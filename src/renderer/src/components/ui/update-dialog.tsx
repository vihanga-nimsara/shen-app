import { ArrowDownToLine, Check, Download, RefreshCw, Sparkles, X } from 'lucide-react'
import type { UpdateStatus } from '../../../../shared/update-types'

import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from '../reui/frame'
import { Badge } from '../reui/badge'
import { Avatar, AvatarFallback } from './base/avatar'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './base/accordion'

function stateCopy(update: UpdateStatus) {
  switch (update.state) {
    case 'checking':
      return 'Looking for a newer release…'
    case 'available':
      return 'The new build is ready to download.'
    case 'downloading':
      return 'Downloading in the background. You can keep listening.'
    case 'downloaded':
      return 'Downloaded. Restart Shen to finish installing.'
    case 'error':
      return update.message ?? 'The update could not be checked.'
    default:
      return 'Shen keeps itself up to date.'
  }
}

function statusFor(update: UpdateStatus) {
  switch (update.state) {
    case 'downloading':
      return { label: 'Downloading', variant: 'info-light' as const }
    case 'downloaded':
      return { label: 'Downloaded', variant: 'success-light' as const }
    case 'available':
      return { label: 'Ready', variant: 'warning-light' as const }
    case 'checking':
      return { label: 'Checking', variant: 'secondary' as const }
    case 'error':
      return { label: 'Failed', variant: 'destructive-light' as const }
    default:
      return { label: 'Current', variant: 'success-light' as const }
  }
}

export function UpdateDialog({
  open,
  update,
  version,
  notes,
  onClose,
  onCheck,
  onInstall
}: {
  open: boolean
  update: UpdateStatus
  version: string
  notes: string[]
  onClose: () => void
  onCheck: () => void
  onInstall: () => void
}) {
  if (!open) return null

  const percent = Math.round(update.percent ?? 0)
  const busy = update.state === 'checking' || update.state === 'downloading'
  const ready = update.state === 'downloaded'
  const status = statusFor(update)
  const activeValue =
    update.state === 'downloaded'
      ? 'install'
      : update.state === 'downloading' || update.state === 'available'
        ? 'download'
        : update.state === 'error'
          ? 'error'
          : 'check'

  const steps = [
    {
      value: 'check',
      icon: <Sparkles className="size-4" />,
      title: 'Check the release',
      badge: version,
      body: `Shen ${version} is the next version on the release channel.`
    },
    {
      value: 'download',
      icon: <Download className="size-4" />,
      title: 'Download the build',
      badge: update.state === 'downloading' ? `${percent}%` : 'Background',
      body:
        update.state === 'error'
          ? update.message ?? 'Download could not finish.'
          : 'Progress continues while Shen stays open. Listening is not interrupted.'
    },
    {
      value: 'install',
      icon: <Check className="size-4" />,
      title: 'Restart to install',
      badge: ready ? 'Ready' : 'Restart',
      body: ready
        ? 'The update is applied the next time Shen starts.'
        : 'Shen installs the update automatically when it restarts.'
    }
  ]

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="update-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Shen update"
        onClick={(event) => event.stopPropagation()}
      >
        <Frame className="w-full [--frame-radius:5px]" spacing="sm">
          <FrameHeader className="flex-row items-start gap-2.5">
            <span className="update-badge">
              {ready ? <Check size={16} /> : <ArrowDownToLine size={16} />}
            </span>
            <div className="min-w-0 flex-1">
              <FrameTitle>{ready ? 'Ready to install' : `Shen ${version}`}</FrameTitle>
              <FrameDescription>{stateCopy(update)}</FrameDescription>
            </div>
            <button type="button" className="update-close" onClick={onClose} aria-label="Close">
              <X size={14} />
            </button>
          </FrameHeader>

          <FramePanel>
            <div className="update-whats">
              <div className="update-whats-title">What's new</div>
              <ul>
                {notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </FramePanel>

          <FramePanel className="p-1.5">
            <Frame className="border-none" stacked spacing="xs">
              {steps.map((step) => (
                <FramePanel key={step.value} className="p-0">
                  <Accordion
                    key={`${step.value}-${update.state}`}
                    type="single"
                    collapsible
                    defaultValue={activeValue === step.value ? step.value : undefined}
                    className="border-none"
                  >
                    <AccordionItem
                      value={step.value}
                      className="border-none bg-transparent p-0 **:data-[slot=accordion-content]:p-0!"
                    >
                      <AccordionTrigger className="items-center px-1 py-1 hover:no-underline">
                        <div className="flex items-center gap-2">
                          <Avatar className="size-8 border">
                            <AvatarFallback className="text-xs">{step.icon}</AvatarFallback>
                          </Avatar>
                          <div className="inline-flex items-center gap-2">
                            <span className="text-foreground/90 font-semibold tracking-tight">
                              {step.title}
                            </span>
                            <Badge
                              variant={step.value === activeValue ? status.variant : 'secondary'}
                              size="sm"
                            >
                              {step.badge}
                            </Badge>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground py-0 pl-11">
                        {step.body}
                        {step.value === 'download' && (update.state === 'downloading' || ready) ? (
                          <div className="update-progress mt-2">
                            <span style={{ width: `${ready ? 100 : percent}%` }} />
                          </div>
                        ) : null}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </FramePanel>
              ))}
            </Frame>
          </FramePanel>

          <FrameFooter className="flex-row items-center justify-between gap-2">
            <span className="text-muted-foreground text-xs">
              {update.state === 'downloaded'
                ? 'Restart to apply the update.'
                : 'Updates install when Shen restarts.'}
            </span>
            <div className="flex gap-2">
              <button type="button" className="btn" onClick={onClose}>
                Later
              </button>
              {ready ? (
                <button type="button" className="btn primary" onClick={onInstall}>
                  <RefreshCw size={13} /> Restart and install
                </button>
              ) : (
                <button type="button" className="btn primary" onClick={onCheck} disabled={busy}>
                  {busy ? <span className="spinner small" /> : <ArrowDownToLine size={13} />}
                  {busy ? 'Working…' : 'Update now'}
                </button>
              )}
            </div>
          </FrameFooter>
        </Frame>
      </div>
    </div>
  )
}

export default UpdateDialog
