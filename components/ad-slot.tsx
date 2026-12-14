"use client"

import { useEffect, useRef } from "react"
import { klientAdsense, slotReklamy, type MiejsceReklamy } from "@/lib/reklamy"

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

interface AdSlotProps {
  miejsce: MiejsceReklamy
  className?: string
}

/**
 * Jednostka reklamowa AdSense. Nic nie renderuje, gdy reklamy są wyłączone
 * (data/reklamy.json). Ma zarezerwowaną wysokość, żeby treść nie skakała
 * podczas ładowania reklamy. Zgody RODO obsługuje komunikat Google (CMP)
 * ładowany razem ze skryptem AdSense w app/layout.tsx.
 */
export function AdSlot({ miejsce, className = "" }: AdSlotProps) {
  const klient = klientAdsense()
  const slot = slotReklamy(miejsce)
  const wyslano = useRef(false)

  useEffect(() => {
    if (!klient || !slot || wyslano.current) return
    wyslano.current = true
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      // Blokery reklam albo brak skryptu: zostaje puste miejsce, strona działa dalej.
    }
  }, [klient, slot])

  if (!klient || !slot) return null

  return (
    <aside aria-label="Reklama" className={`w-full ${className}`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-3 mb-1.5">Reklama</p>
      <ins
        className="adsbygoogle block w-full min-h-[280px] rounded-2xl overflow-hidden"
        style={{ display: "block" }}
        data-ad-client={klient}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  )
}
