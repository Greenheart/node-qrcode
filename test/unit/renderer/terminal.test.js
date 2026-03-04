const test = require('node:test').test
const QRCode = require('#core/qrcode.js')
const TerminalRenderer = require('#renderer/terminal.js')

test('TerminalRenderer interface', function (t) {
  t.assert.deepStrictEqual(typeof TerminalRenderer.render, 'function',
    'Should have render function')
})

test('TerminalRenderer render big', function (t) {
  const sampleQrData = QRCode.create('sample text', { version: 2 })
  let str

  t.assert.doesNotThrow(function () { str = TerminalRenderer.render(sampleQrData) },
    'Should not throw with only qrData param')

  t.assert.doesNotThrow(function () {
    str = TerminalRenderer.render(sampleQrData, {
      margin: 10,
      scale: 1
    })
  }, 'Should not throw with options param')

  t.assert.deepStrictEqual(typeof str, 'string',
    'Should return a string')

  t.assert.doesNotThrow(function () {
    str = TerminalRenderer.render(sampleQrData, { inverse: true })
  }, 'Should not throw with inverse options')

  t.assert.deepStrictEqual(typeof str, 'string',
    'Should return a string if inverse option is set')
})

test('TerminalRenderer render small', function (t) {
  const sampleQrData = QRCode.create('sample text', { version: 2 })
  let str
  let calledCallback = false
  const callback = function () { calledCallback = true }

  t.assert.doesNotThrow(function () { str = TerminalRenderer.render(sampleQrData) },
    'Should not throw with only qrData param')

  t.assert.doesNotThrow(function () {
    str = TerminalRenderer.render(sampleQrData, {
      margin: 10,
      scale: 1,
      small: true
    })
  }, 'Should not throw with options param and without callback')

  t.assert.doesNotThrow(function () {
    str = TerminalRenderer.render(sampleQrData, {
      margin: 10,
      scale: 1,
      small: true
    },
    callback)
  }, 'Should not throw with options param and callback')

  t.assert.deepStrictEqual(typeof str, 'string',
    'Should return a string')

  t.assert.strictEqual(calledCallback, true,
    'Should call a callback')

  t.assert.doesNotThrow(function () {
    str = TerminalRenderer.render(sampleQrData, { small: true, inverse: true })
  }, 'Should not throw with inverse options')

  t.assert.deepStrictEqual(typeof str, 'string',
    'Should return a string if inverse option is set')
})
