const test = require('node:test').test
const BitBuffer = require('#core/bit-buffer.js')
const ByteData = require('#core/byte-data.js')
const Mode = require('#core/mode.js')

test('Byte Data: String Input', function (t) {
  const text = '1234'
  const textBitLength = 32
  const textByte = [49, 50, 51, 52] // 1, 2, 3, 4
  const utf8Text = '\u00bd + \u00bc = \u00be' // 9 char, 12 byte

  const byteData = new ByteData(text)

  t.assert.strictEqual(byteData.mode, Mode.BYTE, 'Mode should be BYTE')
  t.assert.strictEqual(byteData.getLength(), text.length, 'Should return correct length')
  t.assert.strictEqual(byteData.getBitsLength(), textBitLength, 'Should return correct bit length')

  const bitBuffer = new BitBuffer()
  byteData.write(bitBuffer)
  t.assert.deepStrictEqual(bitBuffer.buffer, textByte, 'Should write correct data to buffer')

  const byteDataUtf8 = new ByteData(utf8Text)
  t.assert.strictEqual(byteDataUtf8.getLength(), 12, 'Should return correct length for utf8 chars')
})

test('Byte Data: Byte Input', function (t) {
  const bytes = new Uint8ClampedArray([1, 231, 32, 22])

  const byteData = new ByteData(bytes)
  t.assert.strictEqual(byteData.getLength(), bytes.length, 'Should return correct length')
  t.assert.strictEqual(byteData.getBitsLength(), bytes.length * 8, 'Should return correct bit length')

  const bitBuffer = new BitBuffer()
  byteData.write(bitBuffer)
  t.assert.deepStrictEqual(bitBuffer.buffer, bytes, 'Should write correct data to buffer')
})
