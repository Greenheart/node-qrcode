const test = require('node:test').test
const fs = require('fs')
const path = require('path')
const QRCode = require('#lib/index.js')
const browser = require('#lib/browser.js')
const Helpers = require('#test/helpers.js')

test('toString - no promise available', function (t) {
  Helpers.removeNativePromise()

  t.assert.throws(function () { QRCode.toString() },
    'Should throw if text is not provided')

  t.assert.throws(function () { QRCode.toString('some text') },
    'Should throw if a callback is not provided')

  t.assert.throws(function () { QRCode.toString('some text', {}) },
    'Should throw if a callback is not a function')

  t.assert.throws(function () { QRCode.toString() },
    'Should throw if text is not provided (browser)')

  t.assert.throws(function () { browser.toString('some text') },
    'Should throw if a callback is not provided (browser)')

  t.assert.throws(function () { browser.toString('some text', {}) },
    'Should throw if a callback is not a function (browser)')

  Helpers.restoreNativePromise()
})

test('toString', function (t) {
  t.plan(5)

  t.assert.throws(function () { QRCode.toString() },
    'Should throw if text is not provided')

  QRCode.toString('some text', function (err, str) {
    t.assert.ok(!err, 'There should be no error')
    t.assert.strictEqual(typeof str, 'string',
      'Should return a string')
  })

  t.assert.strictEqual(typeof QRCode.toString('some text').then, 'function',
    'Should return a promise')

  QRCode.toString('some text', { errorCorrectionLevel: 'L' })
    .then(function (str) {
      t.assert.strictEqual(typeof str, 'string',
        'Should return a string')
    })
})

test('toString (browser)', function (t) {
  t.plan(5)

  t.assert.throws(function () { browser.toString() },
    'Should throw if text is not provided')

  browser.toString('some text', function (err, str) {
    t.assert.ok(!err, 'There should be no error (browser)')
    t.assert.strictEqual(typeof str, 'string',
      'Should return a string (browser)')
  })

  t.assert.strictEqual(typeof browser.toString('some text').then, 'function',
    'Should return a promise')

  browser.toString('some text', { errorCorrectionLevel: 'L' })
    .then(function (str) {
      t.assert.strictEqual(typeof str, 'string',
        'Should return a string')
    })
})

test('toString svg', function (t) {
  const file = path.join(__dirname, '/svgtag.expected.out')
  t.plan(6)

  QRCode.toString('http://www.google.com', {
    version: 1, // force version=1 to trigger an error
    errorCorrectionLevel: 'H',
    type: 'svg'
  }, function (err, code) {
    t.assert.ok(err, 'there should be an error ')
    t.assert.ok(!code, 'string should be null')
  })

  fs.readFile(file, 'utf8', function (err, expectedSvg) {
    if (err) throw err

    QRCode.toString('http://www.google.com', {
      errorCorrectionLevel: 'H',
      type: 'svg'
    }, function (err, code) {
      t.assert.ok(!err, 'There should be no error')
      t.assert.strictEqual(code, expectedSvg, 'should output a valid svg')
    })
  })

  QRCode.toString('http://www.google.com', {
    version: 1, // force version=1 to trigger an error
    errorCorrectionLevel: 'H',
    type: 'svg'
  }).catch(function (err) {
    t.assert.ok(err, 'there should be an error (promise)')
  })

  fs.readFile(file, 'utf8', function (err, expectedSvg) {
    if (err) throw err

    QRCode.toString('http://www.google.com', {
      errorCorrectionLevel: 'H',
      type: 'svg'
    }).then(function (code) {
      t.assert.strictEqual(code, expectedSvg, 'should output a valid svg (promise)')
    })
  })
})

test('toString browser svg', function (t) {
  const file = path.join(__dirname, '/svgtag.expected.out')

  t.plan(3)

  fs.readFile(file, 'utf8', function (err, expectedSvg) {
    if (err) throw err

    browser.toString('http://www.google.com', {
      errorCorrectionLevel: 'H',
      type: 'svg'
    }, function (err, code) {
      t.assert.ok(!err, 'There should be no error')
      t.assert.strictEqual(code, expectedSvg, 'should output a valid svg')
    })

    browser.toString('http://www.google.com', {
      errorCorrectionLevel: 'H',
      type: 'svg'
    }).then(function (code) {
      t.assert.strictEqual(code, expectedSvg, 'should output a valid svg (promise)')
    })
  })
})

test('toString utf8', function (t) {
  const expectedUtf8 = [
    '                                 ',
    '                                 ',
    '    █▀▀▀▀▀█ █ ▄█  ▀ █ █▀▀▀▀▀█    ',
    '    █ ███ █ ▀█▄▀▄█ ▀▄ █ ███ █    ',
    '    █ ▀▀▀ █ ▀▄ ▄ ▄▀ █ █ ▀▀▀ █    ',
    '    ▀▀▀▀▀▀▀ ▀ ▀ █▄▀ █ ▀▀▀▀▀▀▀    ',
    '    ▀▄ ▀▀▀▀█▀▀█▄ ▄█▄▀█ ▄█▄██▀    ',
    '    █▄ ▄▀▀▀▄▄█ █▀▀▄█▀ ▀█ █▄▄█    ',
    '    █▄ ▄█▄▀█▄▄  ▀ ▄██▀▀ ▄  ▄▀    ',
    '    █▀▄▄▄▄▀▀█▀▀█▀▀▀█ ▀ ▄█▀█▀█    ',
    '    ▀ ▀▀▀▀▀▀███▄▄▄▀ █▀▀▀█ ▀█     ',
    '    █▀▀▀▀▀█ █▀█▀▄ ▄▄█ ▀ █▀ ▄█    ',
    '    █ ███ █ █ █ ▀▀██▀███▀█ ██    ',
    '    █ ▀▀▀ █  █▀ ▀ █ ▀▀▄██ ███    ',
    '    ▀▀▀▀▀▀▀ ▀▀▀  ▀▀ ▀    ▀  ▀    ',
    '                                 ',
    '                                 '].join('\n')

  t.plan(9)

  QRCode.toString('http://www.google.com', {
    version: 1, // force version=1 to trigger an error
    errorCorrectionLevel: 'H',
    type: 'utf8'
  }, function (err, code) {
    t.assert.ok(err, 'there should be an error ')
    t.assert.ok(!code, 'string should be null')
  })

  QRCode.toString('http://www.google.com', {
    errorCorrectionLevel: 'M',
    type: 'utf8'
  }, function (err, code) {
    t.assert.ok(!err, 'There should be no error')
    t.assert.strictEqual(code, expectedUtf8, 'should output a valid symbol')
  })

  QRCode.toString('http://www.google.com', function (err, code) {
    t.assert.ok(!err, 'There should be no error')
    t.assert.strictEqual(code, expectedUtf8,
      'Should output a valid symbol with default options')
  })

  QRCode.toString('http://www.google.com', {
    version: 1, // force version=1 to trigger an error
    errorCorrectionLevel: 'H',
    type: 'utf8'
  }).catch(function (err) {
    t.assert.ok(err, 'there should be an error (promise)')
  })

  QRCode.toString('http://www.google.com', {
    errorCorrectionLevel: 'M',
    type: 'utf8'
  }).then(function (code) {
    t.assert.strictEqual(code, expectedUtf8, 'should output a valid symbol (promise)')
  })

  QRCode.toString('http://www.google.com').then(function (code) {
    t.assert.strictEqual(code, expectedUtf8,
      'Should output a valid symbol with default options (promise)')
  })
})

test('toString terminal', function (t) {
  const expectedTerminal = fs.readFileSync(path.join(__dirname, '/terminal.expected.out')) + ''

  t.plan(3)

  QRCode.toString('http://www.google.com', {
    errorCorrectionLevel: 'M',
    type: 'terminal'
  }, function (err, code) {
    t.assert.ok(!err, 'There should be no error')
    t.assert.strictEqual(code + '\n', expectedTerminal, 'should output a valid symbol')
  })

  QRCode.toString('http://www.google.com', {
    errorCorrectionLevel: 'M',
    type: 'terminal'
  }).then(function (code) {
    t.assert.strictEqual(code + '\n', expectedTerminal, 'should output a valid symbol (promise)')
  })
})

test('toString byte-input', function (t) {
  const expectedOutput = [
    '                             ',
    '                             ',
    '    █▀▀▀▀▀█  █▄█▀ █▀▀▀▀▀█    ',
    '    █ ███ █ ▀█ █▀ █ ███ █    ',
    '    █ ▀▀▀ █   ▀ █ █ ▀▀▀ █    ',
    '    ▀▀▀▀▀▀▀ █▄▀▄█ ▀▀▀▀▀▀▀    ',
    '    ▀██▄██▀▀▀█▀▀ ▀█  ▄▀▄     ',
    '    ▀█▀▄█▄▀▄ ██ ▀ ▄ ▀▄  ▀    ',
    '    ▀ ▀ ▀▀▀▀█▄ ▄▀▄▀▄▀▄▀▄▀    ',
    '    █▀▀▀▀▀█ █  █▄█▀█▄█  ▀    ',
    '    █ ███ █ ▀█▀▀ ▀██  ▀█▀    ',
    '    █ ▀▀▀ █ ██▀ ▀ ▄ ▀▄▀▄▀    ',
    '    ▀▀▀▀▀▀▀ ▀▀▀ ▀ ▀▀▀ ▀▀▀    ',
    '                             ',
    '                             '
  ].join('\n')
  const byteInput = new Uint8ClampedArray([1, 2, 3, 4, 5])

  t.plan(2)

  QRCode.toString([{ data: byteInput, mode: 'byte' }], { errorCorrectionLevel: 'L' }, (err, code) => {
    t.assert.ok(!err, 'there should be no error')
    t.assert.strictEqual(code, expectedOutput, 'should output the correct code')
  })
})
