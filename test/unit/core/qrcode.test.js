const test = require('node:test').test
const ECLevel = require('#core/error-correction-level.js')
const Version = require('#core/version.js')
const QRCode = require('#core/qrcode.js')

test('QRCode interface', function (t) {
  t.assert.deepStrictEqual(typeof QRCode.create, 'function', 'Should have "creat ===" function')
  t.assert.throws(function () { QRCode.create() }, 'Should throw if no data is provided')
  t.assert.doesNotThrow(function () { QRCode.create('1234567') }, 'Should not throw')

  let qr = QRCode.create('a123456A', {
    version: 1,
    maskPattern: 1,
    errorCorrectionLevel: 'H'
  })
  t.assert.strictEqual(qr.modules.size, 21, 'Should return correct modules count')
  t.assert.strictEqual(qr.maskPattern, 1, 'Should return correct mask pattern')

  const darkModule = qr.modules.get(qr.modules.size - 8, 8)
  t.assert.ok(darkModule, 'Should have a dark module at coords [size-8][8]')

  t.assert.throws(function () {
    qr = QRCode.create({})
  }, 'Should throw if invalid data is passed')

  t.assert.doesNotThrow(function () {
    qr = QRCode.create('AAAAA00000', { version: 5 })
  }, 'Should accept data as string')

  t.assert.doesNotThrow(function () {
    qr = QRCode.create([
      { data: 'ABCDEFG', mode: 'alphanumeric' },
      { data: 'abcdefg' },
      { data: '0123456', mode: 'numeric' }
    ])
  }, 'Should accept data as array of objects')

  t.assert.doesNotThrow(function () {
    qr = QRCode.create('AAAAA00000', { errorCorrectionLevel: 'quartile' })
    qr = QRCode.create('AAAAA00000', { errorCorrectionLevel: 'q' })
  }, 'Should accept errorCorrectionLevel as string')
})

test('QRCode error correction', function (t) {
  let qr
  const ecValues = [
    { name: ['l', 'low'], level: ECLevel.L },
    { name: ['m', 'medium'], level: ECLevel.M },
    { name: ['q', 'quartile'], level: ECLevel.Q },
    { name: ['h', 'high'], level: ECLevel.H }
  ]

  for (let l = 0; l < ecValues.length; l++) {
    for (let i = 0; i < ecValues[l].name.length; i++) {
      t.assert.doesNotThrow(function () {
        qr = QRCode.create('ABCDEFG', { errorCorrectionLevel: ecValues[l].name[i] })
      }, 'Should accept errorCorrectionLevel value: ' + ecValues[l].name[i])

      t.assert.strictEqual(qr.errorCorrectionLevel, ecValues[l].level,
        'Should have correct errorCorrectionLevel value')

      t.assert.doesNotThrow(function () {
        qr = QRCode.create('ABCDEFG', { errorCorrectionLevel: ecValues[l].name[i].toUpperCase() })
      }, 'Should accept errorCorrectionLevel value: ' + ecValues[l].name[i].toUpperCase())

      t.assert.strictEqual(qr.errorCorrectionLevel, ecValues[l].level,
        'Should have correct errorCorrectionLevel value')
    }
  }

  qr = QRCode.create('ABCDEFG')
  t.assert.strictEqual(qr.errorCorrectionLevel, ECLevel.M, 'Should set default EC level to M')
})

test('QRCode version', function (t) {
  let qr = QRCode.create('data', { version: 9, errorCorrectionLevel: ECLevel.M })

  t.assert.strictEqual(qr.version, 9, 'Should create qrcode with correct version')
  t.assert.strictEqual(qr.errorCorrectionLevel, ECLevel.M, 'Should set correct EC level')

  t.assert.throws(function () {
    qr = QRCode.create(new Array(Version.getCapacity(2, ECLevel.H)).join('a'),
      { version: 1, errorCorrectionLevel: ECLevel.H })
  }, 'Should throw if data cannot be contained with chosen version')

  t.assert.throws(function () {
    qr = QRCode.create(new Array(Version.getCapacity(40, ECLevel.H) + 2).join('a'),
      { version: 40, errorCorrectionLevel: ECLevel.H })
  }, 'Should throw if data cannot be contained in a qr code')

  t.assert.doesNotThrow(function () {
    qr = QRCode.create('abcdefg', { version: 'invalid' })
  }, 'Should use best version if the one provided is invalid')
})

test('QRCode capacity', function (t) {
  let qr

  qr = QRCode.create([{ data: 'abcdefg', mode: 'byte' }])
  t.assert.strictEqual(qr.version, 1, 'Should contain 7 byte characters')

  qr = QRCode.create([{ data: '12345678901234567', mode: 'numeric' }])
  t.assert.strictEqual(qr.version, 1, 'Should contain 17 numeric characters')

  qr = QRCode.create([{ data: 'ABCDEFGHIL', mode: 'alphanumeric' }])
  t.assert.strictEqual(qr.version, 1, 'Should contain 10 alphanumeric characters')
})
