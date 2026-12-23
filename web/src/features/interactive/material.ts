// The modal remains the measuring surface even as the inner shell tilts.
export function attachMaterial(shell: HTMLElement) {
  const dialog = shell.closest("dialog")!
  const motion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
  let pending = 0
  let pointer: PointerEvent | undefined

  function paint() {
    pending = 0
    const rect = dialog.getBoundingClientRect()
    const x = pointer ? (pointer.clientX - rect.left) / rect.width : 0.5
    const y = pointer ? (pointer.clientY - rect.top) / rect.height : 0.5
    // Events on a modal backdrop can target the dialog itself.
    if (!pointer || !motion.matches || x < 0 || y < 0 || x > 1 || y > 1) {
      shell.removeAttribute("data-tilt")
      for (const prop of ["--rx", "--ry", "--mx", "--my"]) shell.style.removeProperty(prop)
      return
    }
    shell.toggleAttribute("data-tilt", true)
    shell.style.setProperty("--rx", (0.5 - y) * 2.2 + "deg")
    shell.style.setProperty("--ry", (x - 0.5) * 2.2 + "deg")
    shell.style.setProperty("--mx", x * 100 + "%")
    shell.style.setProperty("--my", y * 100 + "%")
  }
  function schedule(event?: PointerEvent) {
    pointer = event
    if (!pending) pending = requestAnimationFrame(paint)
  }
  function reset() {
    schedule()
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !motion.matches) return reset()
    if (!event.buttons) schedule(event)
  }
  dialog.addEventListener("pointermove", move)
  dialog.addEventListener("pointerleave", reset)
  dialog.addEventListener("pointercancel", reset)
  window.addEventListener("blur", reset)
  motion.addEventListener("change", reset)
  return () => {
    cancelAnimationFrame(pending)
    dialog.removeEventListener("pointermove", move)
    dialog.removeEventListener("pointerleave", reset)
    dialog.removeEventListener("pointercancel", reset)
    window.removeEventListener("blur", reset)
    motion.removeEventListener("change", reset)
  }
}
