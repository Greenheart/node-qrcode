const big = require('./terminal/terminal.js')
const small = require('./terminal/terminal-small.js')

exports.render = function (qrData, options, cb) {
  if (options && options.small) {
    return small.render(qrData, options, cb)
  }
  return big.render(qrData, options, cb)
}
