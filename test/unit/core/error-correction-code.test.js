const test = require('node:test').test
const Utils = require('#core/utils.js')
const Version = require('#core/version.js')
const ECLevel = require('#core/error-correction-level.js')
const ECCode = require('#core/error-correction-code.js')
const Mode = require('#core/mode.js')

test('Error correction codewords', function (t) {
  const levels = [ECLevel.L, ECLevel.M, ECLevel.Q, ECLevel.H]

  for (let v = 1; v <= 40; v++) {
    const totalCodewords = Utils.getSymbolTotalCodewords(v)
    const reservedByte = Math.ceil((Mode.getCharCountIndicator(Mode.BYTE, v) + 4) / 8)

    for (let l = 0; l < levels.length; l++) {
      const dataCodewords = Version.getCapacity(v, levels[l], Mode.BYTE) + reservedByte

      const expectedCodewords = totalCodewords - dataCodewords

      t.assert.strictEqual(ECCode.getTotalCodewordsCount(v, levels[l]), expectedCodewords,
        'Should return correct codewords number')
    }
  }

  t.assert.strictEqual(ECCode.getTotalCodewordsCount(1), undefined,
    'Should return undefined if EC level is not specified')
})

test('Error correction blocks', function (t) {
  const levels = [ECLevel.L, ECLevel.M, ECLevel.Q, ECLevel.H]

  for (let v = 1; v <= 40; v++) {
    for (let l = 0; l < levels.length; l++) {
      t.assert.ok(ECCode.getBlocksCount(v, levels[l]), 'Should return a positive number')
    }
  }

  t.assert.strictEqual(ECCode.getBlocksCount(1), undefined,
    'Should return undefined if EC level is not specified')
})
