import { download } from '/project.js'
import {currentProject, listProjects, listHistory, readVersion, saveVersion, deleteProject, listKits, updateKits,
  listPresets, savePresets, deletePresets} from './library.js'
import {favorites, toggleStar, cleanPreset, importPresets, presetFile} from './presets.js'
import {Mr as initSampler, kr as kitList} from './web-app/scripts/D-8g4gUT.js'

const when = time => new Date(time).toLocaleString(undefined, {dateStyle:'medium',timeStyle:'short'})
function el(tag, cls='', ...children) {
  const node = document.createElement(tag)
  node.className = cls
  node.append(...children)
  return node
}
const div = (cls,...content) => el('div',cls,...content)
const text = (cls,content) => el('span',cls,content)
const glyphs = {
  close:'M6 6l12 12M18 6 6 18', plus:'M12 5v14M5 12h14',
  folder:'M3 7V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  fx:'M4 5v14M12 5v14M20 5v14M1 10h6M9 15h6M17 9h6',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  upload:'M12 15V3M7 8l5-5 5 5M4 16v4h16v-4',
  history:'M3 12a9 9 0 1 0 2.5-6L3 9m0-5v5h5m4-2v5l3 2',
  copy:'M9 9h11v12H9zM15 6V3H4v12h2',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  search:'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  song:'M3 10v4m4-8v12m5-15v18m5-13v8m4-6v4',
}
function icon(key) {
  const ns='http://www.w3.org/2000/svg'
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  const path=document.createElementNS(ns,'path')
  path.setAttribute('d',glyphs[key])
  svg.append(path)
  return svg
}
function field(label,value='',placeholder='') {
  const input=el('input','lib-input')
  input.setAttribute('aria-label',label)
  input.placeholder=placeholder || label
  input.value=value
  input.maxLength=100
  return input
}
function showError(target,error) {
  const box=target.querySelector('.lib-notice')
  box.hidden=false
  box.textContent=error.message || String(error)
  box.classList.add('error')
}
function button(label,fn,cls='',symbol='') {
  const b=el('button','lib-btn '+cls)
  b.type='button'
  b.title=label
  b.setAttribute('aria-label',label)
  if (symbol) b.append(icon(symbol))
  if (!cls.includes('icon-only')) b.append(label)
  b.onclick=async event=>{
    if (b.disabled) return
    const dialog=b.closest('dialog')
    b.disabled=true
    try { await fn(event) } catch(e) { showError(dialog,e) }
    finally { b.disabled=false }
  }
  return b
}

function modal(title,compact=false,startup=false) {
  const dialog=el('dialog','studio-library'+(compact?' lib-compact':''))
  dialog.setAttribute('aria-label',title)
  const close = () => dialog.close()
  const body=div('lib-body')
  const notice=div('lib-notice')
  notice.setAttribute('role','status')
  notice.hidden=true
  const header=div('lib-top',el('h2','',title))
  if(startup) {
    dialog.classList.add('lib-start')
    dialog.addEventListener('cancel',event=>event.preventDefault())
    const mark=el('img')
    mark.src='/sutajio.svg'
    mark.width=30
    mark.height=30
    mark.alt=''
    header.replaceChildren(div('sutajio-brand',mark,'sutajio'),el('h2','','Projects'))
  } else header.append(button('Close',close,'icon-only','close'))
  dialog.append(header,notice,body)
  const stop = e=>e.stopPropagation()
  for(const type of ['keydown','keyup','keypress','paste','cut','copy','mousedown','wheel']) dialog.addEventListener(type,stop)
  dialog.addEventListener('close',()=>dialog.remove(),{once:true})
  dialog.addEventListener('click',e=>{
    if(startup)return
    const r=dialog.getBoundingClientRect()
    if(e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) close()
  })
  document.body.append(dialog)
  dialog.showModal()
  return {dialog,body,close,notice}
}

function askName(title,caption,initial,submit,details) {
  return new Promise(resolve=>{
    const {body,dialog,close}=modal(title,true)
    const input=field('Name',initial)
    const description=field('Description',details,'Description (optional)')
    description.maxLength=300
    const done=button(submit,()=>{
      if(!input.value.trim()) throw Error('Enter a name.')
      resolve({displayName:input.value.trim(),description:description.value.trim()})
      close()
    },'primary')
    dialog.addEventListener('close',()=>resolve(null),{once:true})
    body.append(div('lib-info',caption),input)
    if(details!==undefined) body.append(description)
    body.append(div('lib-actions',button('Cancel',close),done))
    body.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.tagName==='INPUT')done.click()})
    input.focus()
    input.select()
  })
}

function savedItem(input,engine,previous) {
  const clean=cleanPreset(input,engine)
  const id=previous?.id || crypto.randomUUID()
  return {...clean,id,originalPresetId:id,version:(previous?.version || 0)+1,
    updated:Date.now(),attributors:[],origin:'User',picture:null,link:null}
}

export async function installLibrary({get,local,validate,persist,selectProject,exportZip,message,isRecording}) {
  const api=get('EffectsPreset'), engine=get('Katnip').effectsJson
  const presets=api.getUserPresetsRef(), stars=api.getFavoritePresetIdsRef()
  const refresh=async()=>{presets.value=await listPresets()}
  await refresh()
  stars.value=favorites('presets')
  const star=id=>{stars.value=toggleStar('presets',id)}
  async function remove(ids) {
    await deletePresets(ids)
    for(const id of ids) if(stars.value.includes(id)) star(id)
    await refresh()
  }
  async function saveItem(source,previous) {
    const item=savedItem(source,engine,previous)
    await savePresets([item])
    await refresh()
    return item
  }
  Object.assign(api,{
    getUserPresets:refresh,
    getFavoritePresetIds:async()=>stars.value=favorites('presets'),
    toggleFavoritePreset:star,
    deleteUserPreset:item=>remove([item.id]),
    deleteUserPresets:remove,
    createUserPreset:item=>saveItem(item),
    updateUserPreset:item=>saveItem(item,item),
  })

  const fxName = p => p.displayName || p.name || 'My preset'
  const summary = p => p.effects.map(f=>engine.effects[f.slug].name).join(' · ')
  async function edit(item,old) {
    const result=await askName(old?'Edit preset':'Save preset',summary(item),fxName(item),
      old?'Update preset':'Save preset',item.description || '')
    if(!result)return
    const name=result.displayName.toLocaleLowerCase()
    const duplicate=presets.value.find(p=>p.id!==old?.id && p.displayName.toLocaleLowerCase()===name)
    if(duplicate) {
      if(old || !confirm('Replace “'+duplicate.displayName+'” in My Presets?')) {
        result.displayName=unique(result.displayName)
      } else old=duplicate
    }
    const saved=await saveItem({...result,effects:item.effects},old)
    message('Saved to My Presets')
    return saved
  }
  function unique(name,used=new Set(presets.value.map(p=>p.displayName.toLocaleLowerCase()))) {
    let candidate=name
    for(let n=2;used.has(candidate.toLocaleLowerCase());n++)candidate=name.slice(0,90)+' ('+n+')'
    used.add(candidate.toLocaleLowerCase())
    return candidate
  }
  function exportFx(source) {
    try {
      const name=source.type ? api.getTrackPresetDisplay(source).displayName : fxName(source)
      const copy=cleanPreset({displayName:name,effects:source.effects,description:source.description},engine)
      download(presetFile([copy]),copy.displayName+'.fx.json')
    } catch(error) {message(error.message,true)}
  }
  async function saveFx(track,id) {
    try {
      const old=api.getUserPreset(id)
      const display=api.getTrackPresetDisplay(track)
      const displayName = old?.displayName || (display.displayName==='Custom'?'My preset':display.displayName)
      const p=await edit({displayName,effects:track.effects,description:display.description},old)
      if(!p) return
      track.preset='custom'
      track.effectsData={...track.effectsData,originalPresetId:p.id,presetId:p.id,
        displayName:p.displayName,description:p.description,link:null}
      get('$rootScope').$applyAsync()
      get('EditorDB').addSnapshot()
      return p
    }catch(error){ message(error.message,true) }
  }
  function editFx(p,copy=false) {
    const name=copy?unique(fxName(p)):fxName(p)
    return edit({...p,displayName:name},copy?undefined:p).catch(e=>message(e.message,true))
  }

  function browse(section,startup=false) {
    if (document.querySelector('dialog.studio-library'))return
    const {dialog,body,close,notice}=modal(startup?'sutajio projects':'sutajio library',false,startup)
    const projects=button('Projects',()=>show('projects'),'tab','folder')
    const effects=button('FX presets',()=>show('fx'),'tab','fx')
    const search=field('Search')
    search.type='search'
    const actions=div('lib-actions')
    const list=div('lib-list'),detail=div('lib-detail')
    const tabs=div('lib-tabs',projects,effects)
    if(!startup)dialog.querySelector('h2').replaceWith(tabs)
    if(startup) {
      body.append(div('lib-welcome',div('lib-first-icon',icon('song')),
        el('h3','','Start your first project'),
        div('lib-info','Create a blank project or open a sutajio ZIP from your device.')))
    }
    body.append(div('lib-row',div('lib-search',icon('search'),search),actions),div('lib-columns',list,detail))
    let rows=[],selected,epoch=0
    const isSong=()=>section==='projects'
    const idFor=item=>isSong()?item.projectId:item.id
    const title=item=>isSong()?item.name:item.displayName
    const info=item=>isSong()?item.tracks+' track'+(item.tracks===1?'':'s')+' · '+item.bpm+' BPM':item.effects.length+' FX'
    const note=msg=>{notice.classList.remove('error');notice.textContent=msg;notice.hidden=false}
    const handle=error=>showError(dialog,error)
    const current=()=>currentProject()?.projectId
    function draw() {
      const q=search.value.trim().toLowerCase()
      const filtered=rows.filter(row=>title(row).toLowerCase().includes(q))
      if(!filtered.some(r=>idFor(r)===selected))selected=idForOrNull(filtered[0])
      list.replaceChildren()
      for(const item of filtered) {
        const id=idFor(item)
        const row=button(title(item),()=>{
          selected=id
          for(const other of list.children)other.setAttribute('aria-pressed',String(other===row))
          showDetail(item)
        },'lib-item')
        if(startup)row.ondblclick=()=>selectProject(id).catch(handle)
        const live=isSong() && current()===id
        const starMark=!isSong() && stars.value.includes(id)
        row.setAttribute('aria-pressed',String(selected===id))
        row.replaceChildren(div('lib-art',icon(isSong()?'song':'fx')),
          div('lib-label',text('lib-name',title(item)),text('lib-small',info(item))),
          live?text('lib-current','Open'):starMark?text('lib-gold','★'):'')
        list.append(row)
      }
      if(!filtered.length)list.append(div('lib-empty',q?'No matches':isSong()?'No saved projects':'No saved presets'))
      showDetail(filtered.find(r=>idFor(r)===selected))
    }
    function showDetail(item) {
      detail.replaceChildren()
      if(!item) {
        detail.append(div('lib-empty',search.value.trim()?'Try a different search.':isSong()?'Start a project or open a ZIP.':'Save a track’s effect chain or import a preset JSON file.'))
        return
      }
      detail.append(el('h3','',title(item)),div('lib-info',info(item)+' · '+when(item.updated)))
      if(isSong())songDetail(item).catch(handle)
      else presetDetail(item)
    }
    function idForOrNull(item){return item?idFor(item):null}
    search.oninput=draw
    if(startup) {
      const openSelected=()=>detail.querySelector('.lib-actions .primary')?.click()
      search.addEventListener('keydown',e=>{
        if(e.key==='Enter'&&!e.isComposing)openSelected()
      })
    }
    async function show(tab,id) {
      const call=++epoch
      notice.hidden=true
      notice.textContent=''
      section=tab
      search.value=''
      search.placeholder=isSong()?'Search projects':'Search presets'
      projects.setAttribute('aria-pressed',String(isSong()))
      effects.setAttribute('aria-pressed',String(!isSong()))
      actions.replaceChildren()
      detail.replaceChildren()
      list.replaceChildren(div('lib-empty','Loading…'))
      if(isSong()) {
        if(!startup && !await persist() && !isRecording())note('Current edits could not be saved. Save a ZIP before switching.')
        const entries=await listProjects()
        if(call!==epoch)return
        rows=entries
        selected=id||current()
        const create=button('New project',()=>selectProject(null),'primary','plus')
        actions.append(button('Open ZIP',()=>local.open(),'','upload'),create)
        if(startup) {
          dialog.classList.toggle('lib-first',!rows.length)
          if(rows.length)search.focus()
          else create.focus()
        }
      } else {
        await refresh()
        if(call!==epoch)return
        rows=presets.value
        selected=id
        const exportAll=button('Export all',()=>download(presetFile(rows),'sutajio presets.json'),'','download')
        exportAll.disabled=!rows.length
        actions.append(exportAll,button('Import presets',pickPresets,'primary','upload'))
      }
      draw()
    }
    async function songDetail(item) {
      const id=item.projectId
      const live=current()===id
      const buttons=div('lib-actions')
      if(live)buttons.append(button('Save revision',async()=>{
        const form=await askName('Save revision','Keep a named version of this project.','Version '+(item.number+1),'Save revision')
        if(!form)return
        if(!await persist(false,form.displayName))throw Error('Could not save this revision.')
        await show('projects',id)
        note('Revision saved')
      },'primary','plus'))
      else buttons.append(button('Open project',async()=>{
        if(!startup)validate(await readVersion(item.id))
        await selectProject(id)
      },'primary'))
      buttons.append(button('Duplicate',async()=>{
        const name=await askName('Duplicate project','Make an independent copy of the latest version.',item.name.slice(0,93)+' copy','Duplicate')
        if(!name)return
        const session=await readVersion(item.id)
        validate(session)
        session.project.revision.song.name=name.displayName
        const copy=await saveVersion(session,'Duplicated project',{create:true,activate:false})
        await show('projects',copy.projectId)
      },'','copy'),button('Export ZIP',async()=>exportZip(await readVersion(item.id)),'icon-only','download'))
      if(!live) buttons.append(button('Delete project',async()=>{
        if(!confirm('Delete “'+item.name+'” and all its saved versions from this browser?'))return
        await deleteProject(id)
        await show('projects')
      },'icon-only danger','trash'))
      const history=div('lib-history')
      detail.append(buttons,div('lib-section',icon('history'),'Revision history'),history)
      const versions=await listHistory(id)
      for(const [i,version] of versions.entries()) {
        const row=div('lib-version',div('lib-label',
          text('lib-name','v'+version.number+' · '+(version.label||'Autosave')),
          text('lib-small',when(version.updated))))
        if(i===0) row.append(text('lib-current','Latest'))
        else row.append(button('Restore',async()=>{
          if(!confirm('Open version '+version.number+' of “'+item.name+'” as a new revision? The current version will stay in history.'))return
          await selectProject(id,version.id)
        },'small'))
        row.append(button('Export version '+version.number,async()=>exportZip(await readVersion(version.id)),'icon-only','download'))
        history.append(row)
      }
    }

    function presetDetail(p) {
      const starred=stars.value.includes(p.id)
      const apply=button('Apply to track',()=>{
        const track=get('EditorRevision').selectedTrack
        if(!track || track.isFrozen || isRecording())throw Error('Select an editable track and stop recording first.')
        close()
        get('EditorTrack').selectPreset(p)
      },'primary')
      const buttons=div('lib-actions',apply,
        button('Edit',async()=>{await editFx(p);await show('fx',p.id)}),
        button('Export preset',()=>exportFx(p),'icon-only','download'),
        button('Delete preset',async()=>{
          if(!confirm('Remove “'+p.displayName+'” from My Presets? Existing track effects will stay in place.'))return
          await remove([p.id])
          await show('fx')
        },'icon-only danger','trash'))
      const heart=button(starred?'★':'☆',()=>{star(p.id);draw()},'lib-star')
      heart.setAttribute('aria-pressed',String(starred))
      heart.title=starred?'Remove from Favorites':'Add to Favorites'
      heart.setAttribute('aria-label',heart.title)
      buttons.insertBefore(heart,buttons.children[1])
      detail.append(buttons)
      if(p.description)detail.append(div('lib-description',p.description))
      detail.append(div('lib-section',icon('fx'),'Effect chain'))
      for(const [i,fx] of p.effects.entries()) {
        const img=el('img')
        img.alt=''
        img.src=engine.effectsUI.effects[fx.slug].previewImage.url
        detail.append(div('lib-effect',text('lib-small',String(i+1).padStart(2,'0')),img,engine.effects[fx.slug].name,fx.bypass?text('lib-small','Bypassed'):''))
      }
    }
    function pickPresets() {
      const input=el('input')
      input.type='file'
      input.multiple=true
      input.accept='.json,application/json'
      input.onchange=async()=>{
        try {
          const files=[...input.files]
          if(files.reduce((n,f)=>n+f.size,0)>16*1024*1024)throw Error('Import up to 16 MB of presets at once.')
          const used=new Set(presets.value.map(p=>p.displayName.toLocaleLowerCase()))
          const imports=[]
          for (const file of files) {
            for (const p of importPresets(await file.text(),engine)) {
              p.displayName=unique(p.displayName,used)
              imports.push(savedItem(p,engine))
            }
          }
          if(!imports.length)return
          await savePresets(imports)
          await show('fx',imports[0].id)
          note('Imported '+imports.length+(imports.length===1?' preset':' presets'))
        }catch(e){handle(e)}
      }
      input.click()
    }
    show(section).catch(handle)
  }
  Object.assign(local,{projects:()=>browse('projects'),fxLibrary:()=>browse('fx'),saveFx,editFx,exportFx})
  initSampler()
  const db=get('EditorDB')
  const readFile=db.getFile.bind(db)
  const kitAudio=new Map()
  db.getFile=async id=>kitAudio.has(id)?{sampleId:id,blob:kitAudio.get(id)}:readFile(id)
  function loadKits(rows) {
    const list=kitList()
    for(const kit of list) URL.revokeObjectURL(kit.audioUrl)
    list.length=0
    for(const {kit,media} of rows) {
      for(const [key,blob] of media) kitAudio.set(key,blob)
      list.push({...kit,audioUrl:URL.createObjectURL(media.values().next().value)})
    }
    get('$rootScope').$applyAsync()
  }
  loadKits(await listKits())
  local.manageKit=async (action,track)=>{
    const original=track.samplerKit
    const existing=kitList().find(kit=>kit.id===original.originalSamplerKitId)
    try {
      if(action==='delete') {
        if(!existing || !confirm('Delete “'+existing.displayName+'” from My Kits?'))return
        loadKits(await updateKits(existing,null))
        original.originalSamplerKitId=null
        message('Kit removed. Track samples kept.')
        return
      }
      const create=action==='copy'||!existing
      let displayName=original.displayName || 'My kit'
      if(create || action==='rename') {
        const form=await askName(action==='rename'?'Rename kit':'Save sampler kit',
          'Keep this kit in My Kits on this browser.',displayName,'Save kit')
        if(!form)return
        displayName=form.displayName
      }
      const id=create?crypto.randomUUID():existing.id
      const source=action==='rename'?existing:original
      const kit=JSON.parse(JSON.stringify({id,displayName,kit:source.kit,type:source.type,
        sampleIds:source.sampleIds,userId:'local',modifiedOn:new Date().toISOString()}))
      if(!kit.sampleIds.length)throw Error('Import or record a pad first.')
      const media=new Map()
      for (const key of kit.sampleIds) {
        const blob=(await db.getFile(key))?.blob
        if(!(blob instanceof Blob))throw Error('Missing sampler audio.')
        media.set(key,blob)
      }
      loadKits(await updateKits(kit,media))
      Object.assign(original,{originalSamplerKitId:id,displayName})
      await get('EditorPlayer').current.updateMix()
      db.addSnapshot()
      message('Saved to My Kits')
      return kit
    }catch(error){message(error.message,true)}
  }
  return ()=>browse('projects',true)
}
