// Only id lists go in localStorage. Complete effects chains live in IndexedDB.
export function favorites(kind) {
  try {
    const values = JSON.parse(localStorage.getItem('studio-favorites-'+kind) || '[]')
    return Array.isArray(values) ? values.filter(v => typeof v==='string') : []
  } catch { return [] }
}
export function toggleStar(kind,id) {
  const ids = favorites(kind)
  const next = ids.includes(id) ? ids.filter(v => v!==id) : [id,...ids]
  localStorage.setItem('studio-favorites-'+kind,JSON.stringify(next))
  return next
}

export function cleanPreset(input, engine) {
  const name = input?.displayName ?? input?.name
  if (typeof name!=='string' || !name.trim() || name.length>100)
    throw Error('Choose a preset name of 1–100 characters.')
  const effects = input.effects
  if (!Array.isArray(effects) || !effects.length || effects.length > engine.effectsUI.maxEffectsPerChain)
    throw Error('A preset needs 1–' + engine.effectsUI.maxEffectsPerChain + ' effects.')
  const chain = effects.map(fx => {
    const slug = fx?.slug
    const meta = typeof slug==='string' && engine.effects[slug]
    if (!meta?.visible) throw Error('This preset uses an unavailable pedal.')
    if (!fx.params || typeof fx.params!=='object' || Array.isArray(fx.params) ||
        (fx.bypass!==undefined && typeof fx.bypass!=='boolean')) throw Error('Invalid settings for ' + meta.name)
    const params = {}
    for (const [key, val] of Object.entries(fx.params)) {
      const p = Object.hasOwn(meta.params,key) && meta.params[key]
      const valid = p.type==='float' && Number.isFinite(val) && val>=p.min-1e-5 && val<=p.max+1e-5 ||
        p.type==='bool' && typeof val==='boolean' ||
        p.type==='enum' && p.values.some(v=>v.slug===val)
      if (!valid) throw Error('Invalid ' + meta.name + ' setting — ' + key)
      params[key] = val
    }
    return {slug, bypass:fx.bypass ?? false, params}
  })
  return {displayName:name.trim(), description:typeof input.description==='string' ? input.description.slice(0,300) : '', effects:chain}
}

export function presetFile(presets) {
  const data = presets.map(({displayName,description,effects}) => ({displayName,description,effects}))
  return new Blob([JSON.stringify({format:'studio-fx-1',presets:data},null,2)],{type:'application/json'})
}

export function importPresets(json,engine) {
  const data = JSON.parse(json)
  if (data?.format && data.format!=='studio-fx-1') throw Error('Unsupported preset format.')
  const rows = Array.isArray(data) ? data : data?.presets ?? [data]
  if (!Array.isArray(rows) || !rows.length || rows.length>500) throw Error('Select a file with 1–500 presets.')
  return rows.map(row => cleanPreset(row,engine))
}
