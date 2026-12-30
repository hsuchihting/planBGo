export function useTrip() {
  const ids = useState<string[]>('ids', () => []),
    open = useState('open', () => false)
  function save(next: string[]) {
    ids.value = next
    try {
      localStorage.setItem('planbgo', JSON.stringify(next))
    } catch {}
  }
  function restore() {
    try {
      const parsed = JSON.parse(localStorage.getItem('planbgo') || '[]')
      if (Array.isArray(parsed)) ids.value = valid(parsed)
    } catch {}
  }
  function toggle(id: string) {
    if (ids.value.includes(id)) save(ids.value.filter((x) => x !== id))
    else if (ids.value.length >= 4) {
      open.value = true
    } else save([...ids.value, id])
  }
  return { open, ids, restore, toggle, save }
}
export function valid(input: string[]) {
  return [...new Set(input)]
    .filter((id) => spots.some((s) => s.id === id))
    .slice(0, 4)
}
