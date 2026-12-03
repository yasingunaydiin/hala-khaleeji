/* Loads Hala's lesson code in Node (no browser), for the tools in this folder. */
globalThis.window = globalThis;
globalThis.Audio = function () {};
const app = {
  ...(await import('../src/data/letters.js')),
  ...(await import('../src/data/units.js')),
  ...(await import('../src/data/harakat.js')),
  ...(await import('../src/lessons/questions.js')),
  ...(await import('../src/lessons/letterDrill.js')),
  ...(await import('../src/lessons/vowelDrill.js')),
  ...(await import('../src/lessons/tests.js')),
};
export default app;
