const { createClient } = require('./node_modules/@insforge/sdk/dist/index.js');
console.log(createClient);
// I can't require it directly because it's ESM only? Wait! @insforge/sdk might be ESM only.
