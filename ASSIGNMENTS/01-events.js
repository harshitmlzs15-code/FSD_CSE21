const { EventEmitter } = require('node:events')

class Workshop extends EventEmitter {
  register(name) {
    this.emit('registered', name)
  }
}

const workshop = new Workshop()
const button = new EventEmitter()
workshop.on('registered', name => console.log('Registered:', name))
button.once('click', () => workshop.register('Harshit'))

console.log('Start')
setTimeout(() => console.log('Timer'), 0)
setImmediate(() => console.log('Immediate'))
process.nextTick(() => console.log('Next tick'))
button.emit('click') // Listeners run before emit returns.
console.log('End')
// At the top level the timer and immediate can run in either order.
