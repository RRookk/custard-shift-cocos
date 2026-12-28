/* Implement the adapter in a copy of this file. See brief/controls.md. */
'use strict';
function create(course){
  throw Error('Implement create(course) and the public step/snapshot/pause/restart API.');
}
function record(store,count){
  throw Error('Implement record(store,count) with a memory fallback.');
}
const api={create,record};
if(typeof module==='object'&&module.exports)module.exports=api;
else window.PuddingGame=api;
