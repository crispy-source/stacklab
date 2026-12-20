import { openDB } from "idb"

const journal = "stacklab.pending"
export async function openStorage() {
  const db = await openDB("stacklab", 1, {
    upgrade(db) {
      db.createObjectStore("collection")
    },
  })
  const initial = await db.get("collection", "current")
  let revision = initial?.revision ?? 0
  let queue = Promise.resolve()
  const pending = sessionStorage.getItem(journal)
  const recovery = pending && JSON.parse(pending)
  const writer = recovery?.writer ?? crypto.randomUUID()
  const canRecover = recovery && (recovery.base === revision || initial?.writer === writer)
  if (recovery && initial?.data === recovery.data) sessionStorage.removeItem(journal)
  const retry = canRecover && initial?.data !== recovery.data
  return {
    initial: (retry ? recovery.data : initial?.data) as string | undefined,
    retry,
    save(data: string) {
      // Un reload poate anula o tranzacție înaintea evenimentului complete.
      // Păstrăm ultima intenție doar în fila locală, până la confirmarea din IndexedDB.
      const entry = JSON.stringify({ data, base: revision, writer })
      try {
        sessionStorage.setItem(journal, entry)
      } catch {
        /* IndexedDB rămâne disponibil. */
      }
      queue = queue.then(async () => {
        const tx = db.transaction("collection", "readwrite")
        const last = await tx.store.get("current")
        if ((last?.revision ?? 0) !== revision && last?.writer !== writer)
          throw new Error("Colecția a fost modificată în altă filă. Reîncarcă pagina.")
        revision = (last?.revision ?? 0) + 1
        await tx.store.put({ revision, data, writer }, "current")
        await tx.done
        if (sessionStorage.getItem(journal) === entry) sessionStorage.removeItem(journal)
      })
      return queue
    },
    close() {
      db.close()
    },
  }
}
