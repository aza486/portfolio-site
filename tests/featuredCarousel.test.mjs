import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { desktopProjectOrder, mobileProjectOrder } from '../src/data/projectOrder.ts';
import { initialFeaturedCenter, featuredOccurrence, canHighlight } from '../src/components/home/featuredCarousel.ts';
import { projectIndex } from '../src/components/home/carouselMath.ts';

const source = 'abcdefg'.split('').map(id => ({ id: `project-${id}`, featured: 'aeb'.includes(id), title: `Title ${id}` }));
const ids = items => items.map(p => p.id.replace('project-', '')).join('');

test('device orders use stable IDs and retain every original project record', () => {
  assert.equal(ids(desktopProjectOrder(source)), 'aebdfcg');
  assert.equal(ids(mobileProjectOrder(source)), 'eabdfcg');
  assert.equal(ids(source), 'abcdefg');
  for (const order of [desktopProjectOrder, mobileProjectOrder]) {
    const result = order([...source].reverse().map(p => ({...p,title:'Translated title'})));
    assert.equal(ids(result), order === desktopProjectOrder ? 'aebdfcg' : 'eabdfcg');
    const ordered=order(source);
    assert.equal(new Set(ordered).size, source.length);
    assert.ok(ordered.every(p=>source.includes(p)));
    assert.deepEqual(order([...source,{id:'future-project'}]).at(-1),{id:'future-project'});
    assert.equal(order(source.slice(0,6)).length,6);
    assert.deepEqual(order([]),[]);
  }
  const data=readFileSync(new URL('../src/data/projects.ts',import.meta.url),'utf8');
  assert.match(data,/id: "project-e",\s+featured: true/);
  const entries=[...data.matchAll(/id: "(project-[a-z])",\s*(featured: true,)?/g)];
  assert.deepEqual(entries.map(([,id])=>id),source.map(p=>p.id));
  assert.deepEqual(entries.filter(([, ,featured])=>featured).map(([,id])=>id),['project-a','project-b','project-e']);
  assert.match(data,/export const projects = mobileProjectOrder\(projectEntries\)/);
});

test('initial visible slots are LibreDesk, Bewerbius and Profotolab; Bewerbius is centered', () => {
  const projects=desktopProjectOrder(source), initial=initialFeaturedCenter(projects);
  assert.equal(initial,1);
  assert.equal(ids([-1,0,1].map(offset=>projects[projectIndex(initial+offset,projects.length)])),'aeb');
  assert.equal(initialFeaturedCenter([]),1);
  assert.equal(initialFeaturedCenter([{featured:true}]),1);
  assert.equal(initialFeaturedCenter([{featured:true},{},{},{}]),0);
});

test('subsequent automatic entries retain all three featured projects across loop seams', () => {
  const projects=desktopProjectOrder(source), initial=initialFeaturedCenter(projects);
  const highlighted=[initial]; // The initial centered occurrence is highlighted after the intro.
  for(let step=0;step<21;step++) {
    const from=initial+step, occurrence=featuredOccurrence(from,from+1,true);
    if(projects[projectIndex(occurrence,projects.length)].featured) highlighted.push(occurrence);
  }
  assert.equal(ids(highlighted.map(i=>projects[projectIndex(i,projects.length)])),'e aeb aeb aeb'.replaceAll(' ',''));
  assert.equal(new Set(highlighted).size,highlighted.length);
});

test('manual moves, reverse moves and cancelled snaps never introduce a highlight', () => {
  assert.equal(featuredOccurrence(1,2,false),null);
  assert.equal(featuredOccurrence(4,5,false),null);
  assert.equal(featuredOccurrence(4,3,true),null);
  assert.equal(featuredOccurrence(4,4,true),null);
  assert.equal(featuredOccurrence(5,6,true),7);
});

test('intro, user interaction, reduced motion, mobile and hidden tabs block highlights', () => {
  const idle={desktop:true,introComplete:true,reduced:false,hidden:false,hovered:false,focused:false,dragging:false,queued:false};
  assert.equal(canHighlight(idle),true);
  for(const field of Object.keys(idle)) assert.equal(canHighlight({...idle,[field]:!idle[field]}),false,field);
});
