import {$r as initVue, Br as node} from './DSsUTr0G.js'
initVue()

export function wordmark(section = '') {
  return {
    name: 'SutajioWordmark',
    props: {height: {type: Number, default: 32}, monochrome: Boolean},
    setup(props) {
      const width = section ? 208 : 126
      const title = section ? 'sutajio ' + section : 'sutajio'
      return () => node('svg', {
        role: 'img', 'aria-label': title, viewBox: '0 0 ' + width + ' 32',
        width: width * props.height / 32, height: props.height,
      }, [
        node('image', {href: '/sutajio.svg', x: 0, y: 2, width: 28, height: 28}),
        node('text', {x: 36, y: 23, fill: 'currentColor', 'font-family': 'Inter, sans-serif',
          'font-weight': 760, 'font-size': 24, 'letter-spacing': '-1.1'}, title),
      ])
    },
  }
}

export default wordmark()
