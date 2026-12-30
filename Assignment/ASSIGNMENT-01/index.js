const { EventEmitter } = require('node:events')

class Workshop extends EventEmitter {
  join(name) {
    this.emit('greet', name)
  }

  leave(name) {
    this.emit('exit', name)
  }
}

const workshop = new Workshop()
workshop.on('greet', name => console.log('Welcome, ' + name))
workshop.on('exit', name => console.log('Goodbye, ' + name))

// Model a button click with an event object, without a browser DOM.
const button = new EventEmitter()
button.on('click', event => workshop.join(event.target.value))

console.log('Start')
setTimeout(() => console.log('Timer'), 0)
setImmediate(() => console.log('Immediate'))
process.nextTick(() => console.log('Next tick'))
button.emit('click', { target: { value: 'Harshit' } })
workshop.leave('Harshit')
console.log('End')
// Click listeners run synchronously. At the top level the timer and immediate can swap.
