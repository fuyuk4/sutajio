// Keep incomplete typed values out of the transport. The surrounding control
// handles vertical dragging and shares the same commit and undo path.
export function installTempo(app) {
  app.directive('sutajioTempo', () => ({
    link(scope, element) {
      const input = element[0]
      const control = input.closest('#studio-toolbar-bpm')
      const min = Number(input.getAttribute('aria-valuemin'))
      const max = Number(input.getAttribute('aria-valuemax'))
      const clamp = n => Math.max(min, Math.min(max, n))
      const value = () => /^\d+$/.test(input.value) ? clamp(Number(input.value)) : scope.revision.metronome.bpm
      function display(bpm) {
        input.value = String(bpm)
        input.setAttribute('aria-valuenow', input.value)
      }
      scope.$watch('tempBpm', display)
      // Let the toolbar handle drags even when the digits are selected.
      let startY
      control.addEventListener('mousedown', event => {
        if (event.button !== 0) return
        startY = event.clientY
        event.preventDefault()
      })
      input.addEventListener('focus', () => input.select())
      control.addEventListener('click', event => {
        if (event.detail && Math.abs(event.clientY - startY) > 3) return
        input.focus()
        input.select()
      })
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '')
      })
      input.addEventListener('keydown', event => {
        event.stopPropagation()
        const key = event.key
        if (key === 'Enter' || key === 'Escape') {
          event.preventDefault()
          if (key === 'Escape') display(scope.revision.metronome.bpm)
          input.blur()
        } else if (key === 'ArrowUp' || key === 'ArrowDown') {
          event.preventDefault()
          const step = event.shiftKey ? 10 : 1
          display(clamp(value() + (key === 'ArrowUp' ? step : -step)))
          input.select()
        }
      })
      input.addEventListener('blur', () => {
        const bpm = value()
        display(bpm)
        scope.$evalAsync(() => {
          scope.tempBpm = bpm
          if (bpm !== scope.revision.metronome.bpm) scope.commitBpmChanges()
        })
      })
    },
  }))
}
