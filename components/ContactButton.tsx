'use client'

import { Fragment, ReactNode, useEffect, useRef, useState } from 'react'
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react'
import ContactForm, { emptyDraft } from './ContactForm'

export default function ContactButton({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [sending, setSending] = useState(false)
  // outlives the dialog, so closing it by accident keeps what was typed
  const draft = useRef(emptyDraft())

  // phones lay the keyboard over the page, so the dialog is sized to what stays visible
  useEffect(() => {
    const viewport = window.visualViewport
    if (!isOpen || !viewport) return
    const root = document.documentElement
    const fit = () => {
      root.style.setProperty('--visible-top', `${viewport.offsetTop}px`)
      root.style.setProperty('--visible-height', `${viewport.height}px`)
    }
    const resize = () => {
      fit()
      const field = document.activeElement
      if (field?.closest('.contact-form')) field.scrollIntoView({ block: 'nearest' })
    }
    fit()
    viewport.addEventListener('resize', resize)
    viewport.addEventListener('scroll', fit)
    return () => {
      viewport.removeEventListener('resize', resize)
      viewport.removeEventListener('scroll', fit)
      root.style.removeProperty('--visible-top')
      root.style.removeProperty('--visible-height')
    }
  }, [isOpen])

  // stays open while sending, so a failure is always seen
  const close = () => {
    if (!sending) setIsOpen(false)
  }

  return (
    <>
      <button
        type="button"
        aria-label="Contact"
        aria-haspopup="dialog"
        className="cursor-pointer"
        data-umami-event="contact-open"
        onClick={() => setIsOpen(true)}
      >
        {children}
      </button>

      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" onClose={close} className="relative">
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 z-90 bg-black/80 backdrop-blur-sm" />
          </TransitionChild>

          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <div className="fixed inset-x-0 top-[var(--visible-top,0px)] z-100 h-[var(--visible-height,100%)] overflow-y-auto overscroll-contain">
              <div className="flex min-h-full items-center justify-center px-2 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
                <DialogPanel className="contact-panel">
                  <DialogTitle>Contact</DialogTitle>
                  <button
                    type="button"
                    onClick={close}
                    disabled={sending}
                    className="contact-close"
                    aria-label="Close"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <ContactForm draft={draft} sending={sending} setSending={setSending} />
                </DialogPanel>
              </div>
            </div>
          </TransitionChild>
        </Dialog>
      </Transition>
    </>
  )
}
