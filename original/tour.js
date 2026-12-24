const preference = 'sutajio.tour.v1'
const steps = [
  ['#studio-toolbar-bpm', 'Set the tempo',
    'Click the number, type a tempo from 40 to 240 and press Enter. You can also drag up or down. The metronome on the left keeps time.'],
  ['#mix-editor-add-track-button', 'Add your first sound',
    'Choose Voice/Audio for a microphone or Virtual instruments to play with your keyboard. You can also drop audio or MIDI files onto the timeline.'],
  ['.mix-editor-toolbar-center', 'Record and listen',
    'Select a track, then press R or click the red circle to record. Use the play button to listen. The arrow beside it returns to the start.'],
  ['.mix-editor-ruler', 'Arrange the song',
    'Click the ruler to move the playhead. Drag clips into place below it, pull an edge to trim, or right-click a clip for more editing tools.'],
  ['.mix-editor-footer', 'Shape the sound',
    'Select a track to see its tools here. Open Effects to try a preset. On a voice track, use Pitch correction for live tuning or open a clip in the Pitch editor.'],
  ['.mix-editor-toolbar-sidetabs', 'Save and share',
    'Edits save in this browser. Projects shows your revision history. Save downloads an editable ZIP, and Export renders a stereo WAV. Replay this tour from Help.'],
]

let dismissInvite
function remember() {
  try { localStorage.setItem(preference,'seen') } catch {}
}

// An optional welcome appears inside the editor, after the project picker.
export function offerTour() {
  try { if (localStorage.getItem(preference)) return } catch {}
  const invite=document.createElement('aside')
  invite.className='tour-card tour-invite'
  invite.setAttribute('aria-label','Welcome to sutajio')
  invite.innerHTML=`
    <h2><img src="/sutajio.svg" width="26" height="26" alt="">Welcome to sutajio</h2>
    <p>Take a quick tour of the controls for making and saving your first song.</p>
    <div class="tour-actions">
      <button type="button" class="tour-skip">Skip</button>
      <button type="button" class="tour-primary">Take a tour</button>
    </div>`
  const controller=new AbortController()
  const options={capture:true,signal:controller.signal}
  dismissInvite=()=>{
    controller.abort()
    invite.remove()
    dismissInvite=null
    remember()
  }
  invite.querySelector('.tour-skip').onclick=dismissInvite
  invite.querySelector('.tour-primary').onclick=startTour
  document.body.append(invite)
  // Starting work dismisses the invitation without consuming the user's click.
  document.addEventListener('pointerdown',e=>{
    if (!invite.contains(e.target)) dismissInvite()
  },options)
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' || (!invite.contains(e.target) && !['Tab','Shift','Control','Alt','Meta'].includes(e.key))) dismissInvite()
  },options)
}

export function startTour() {
  if (document.querySelector('dialog[open]')) return
  dismissInvite?.()
  const tour=document.createElement('dialog')
  tour.className='studio-tour'
  tour.setAttribute('aria-labelledby','tour-title')
  tour.setAttribute('aria-describedby','tour-copy')
  tour.innerHTML=`
    <div class="tour-focus" aria-hidden="true"></div>
    <section class="tour-card">
      <div class="tour-progress" aria-hidden="true"><span></span></div>
      <div class="tour-content" aria-live="polite" aria-atomic="true">
        <div class="tour-step"></div>
        <h2 id="tour-title"></h2>
        <p id="tour-copy"></p>
      </div>
      <div class="tour-actions">
        <button type="button" class="tour-skip">Skip tour</button>
        <button type="button" class="tour-back">Back</button>
        <button type="button" class="tour-primary" autofocus>Next</button>
      </div>
    </section>`
  const find=selector=>tour.querySelector(selector)
  const card=find('.tour-card'), focus=find('.tour-focus')
  const next=find('.tour-primary'), back=find('.tour-back')
  let index=0
  function position() {
    const target=document.querySelector(steps[index][0])
    const rect=target?.getBoundingClientRect()
    const w=innerWidth, h=innerHeight, gap=18
    const visible=rect?.width && rect.height && rect.left<w && rect.right>0 && rect.bottom>0 && rect.top<h
    const left=visible?Math.max(4,rect.left-5):w/2
    const right=visible?Math.min(w-4,rect.right+5):left
    const top=visible?Math.max(4,rect.top-5):h/2
    const bottom=visible?Math.min(h-4,rect.bottom+5):top
    Object.assign(focus.style,{left:left+'px',top:top+'px',width:(right-left)+'px',height:(bottom-top)+'px'})
    const x=Math.max(12,Math.min((left+right-card.offsetWidth)/2,w-card.offsetWidth-12))
    const y=bottom+gap+card.offsetHeight<h-12 ? bottom+gap : top-gap-card.offsetHeight
    const fits=visible && y>=12
    tour.classList.toggle('tour-centered',!fits)
    card.style.left=(fits?x:(w-card.offsetWidth)/2)+'px'
    card.style.top=(fits?y:(h-card.offsetHeight)/2)+'px'
  }
  function show(i) {
    index=i
    const [,title,copy]=steps[i]
    find('.tour-step').textContent='Step '+(i+1)+' of '+steps.length
    find('.tour-progress span').style.width=(i+1)/steps.length*100+'%'
    find('#tour-title').textContent=title
    find('#tour-copy').textContent=copy
    back.hidden=i===0
    next.textContent=i===steps.length-1?'Finish':'Next'
    position()
    next.focus({preventScroll:true})
  }
  const finish=()=>tour.close()
  next.onclick=()=>index===steps.length-1?finish():show(index+1)
  back.onclick=()=>{if(index>0)show(index-1)}
  find('.tour-skip').onclick=finish
  tour.addEventListener('keydown',event=>{
    event.stopPropagation()
    if (event.key==='ArrowRight') next.click()
    if (event.key==='ArrowLeft') back.click()
  })
  tour.addEventListener('keyup',event=>event.stopPropagation())
  tour.addEventListener('close',()=>{
    window.removeEventListener('resize',position)
    tour.remove()
    remember()
  },{once:true})
  document.body.append(tour)
  tour.showModal()
  show(0)
  window.addEventListener('resize',position)
}
