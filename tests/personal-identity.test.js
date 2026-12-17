const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function makeElement() {
  return {
    style: {},
    className: '',
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() {
        return false;
      }
    },
    addEventListener() {},
    appendChild() {},
    remove() {},
    querySelector() {
      return makeElement();
    },
    querySelectorAll() {
      return [];
    },
    set textContent(value) {
      this._textContent = value;
    },
    get textContent() {
      return this._textContent || '';
    },
    set innerHTML(value) {
      this._innerHTML = value;
    },
    get innerHTML() {
      return this._innerHTML || '';
    }
  };
}

function loadApp() {
  const appPath = path.join(__dirname, '..', 'app.js');
  const code = fs.readFileSync(appPath, 'utf8');
  const healthScore = require('../health-score.js');
  const sandbox = {
    console,
    setTimeout() {},
    clearTimeout() {},
    requestAnimationFrame() {
      return 1;
    },
    cancelAnimationFrame() {},
    localStorage: {
      getItem() {
        return null;
      },
      setItem() {}
    },
    document: {
      body: makeElement(),
      addEventListener() {},
      getElementById() {
        return makeElement();
      },
      querySelectorAll() {
        return [];
      },
      createElement() {
        return makeElement();
      }
    },
    supabase: {
      createClient() {
        return {
          from() {
            return this;
          },
          select() {
            return this;
          },
          order() {
            return Promise.resolve({ data: [], error: null });
          },
          channel() {
            return {
              on() {
                return this;
              },
              subscribe() {
                return this;
              }
            };
          }
        };
      }
    },
    window: {},
    PfigHealthScore: healthScore
  };
  sandbox.window.PfigHealthScore = healthScore;

  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: appPath });
  return sandbox;
}

test('resolves the signed-in employee by Entra OID even for an administrator', () => {
  const app = loadApp();
  const fixtures = [
    { id: 'other', name: 'Other Person', entra_oid: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' },
    { id: 'self', name: 'Signed In Person', entra_oid: 'D5A551CB-F1C4-4696-B391-630C838D2471' }
  ];

  const employee = app.resolveSignedInEmployee(fixtures, {
    oid: 'd5a551cb-f1c4-4696-b391-630c838d2471',
    canEdit: true
  });

  assert.equal(employee.id, 'self');
});
test('uses the only authorized employee row when a personal account is signed in', () => {
  const app = loadApp();
  const fixtures = [{ id: 'self', name: 'Signed In Person', entra_oid: null }];

  const employee = app.resolveSignedInEmployee(fixtures, {
    oid: 'd5a551cb-f1c4-4696-b391-630c838d2471',
    canEdit: false
  });

  assert.equal(employee.id, 'self');
});
