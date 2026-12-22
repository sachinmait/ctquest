import {render,screen,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe,it,expect,vi} from 'vitest';
import {MemoryRouter} from 'react-router-dom';
import {ProgressProvider} from '@/features/progress/ProgressContext';
import {WorldMap} from '@/features/universe/WorldMap';
import type {WalkSnapshot} from '@/features/universe/explorerScene';
import type {TrackId} from '@/features/learningPath/path';
const fixture=vi.hoisted(()=>({outfit:vi.fn(),step:vi.fn(),view:vi.fn(),dispose:vi.fn(),fail:false}));
vi.mock('@/features/universe/explorerScene',async(importOriginal)=>{
 const actual=await importOriginal<typeof import('@/features/universe/explorerScene')>();
 return {...actual,createExplorerScene:(_canvas:HTMLCanvasElement,_grade:number,report:(s:WalkSnapshot)=>void,fail:()=>void)=>{
  if(fixture.fail){queueMicrotask(fail);return {controls:{},dispose:fixture.dispose};}
  const initial:WalkSnapshot={ready:true,moving:false,place:null,destination:null,node:'bend-challenges'};
  report(initial);
  return {controls:{go:(place:TrackId)=>report({...initial,place,destination:place,node:'visit-'+place}),step:fixture.step,stop:vi.fn(),reset:()=>report(initial),view:fixture.view,turn:vi.fn(),outfit:fixture.outfit},dispose:fixture.dispose};
 }};
});
describe('Explorer user interface (renderer mocked, real learning routes)',()=>{
 it('selects outfits, supports keyboard direction and shows actual Grade 5 mentor game links',async()=>{
  fixture.fail=false;const user=userEvent.setup(),onSelect=vi.fn();
  render(<ProgressProvider><MemoryRouter><WorldMap inlineGames={false} grade={5} selected="tech" onSelect={onSelect} finished={[]}/></MemoryRouter></ProgressProvider>);
  await user.click(screen.getByRole('button',{name:'Walk with explorer'}));
  const walk=await screen.findByTestId('walk-world');
  await user.click(await within(walk).findByRole('button',{name:'Cosmic'}));expect(fixture.outfit).toHaveBeenCalledWith(2);
  await user.click(within(walk).getByRole('button',{name:'See whole island'}));expect(fixture.view).toHaveBeenCalledWith(false);
  within(walk).getByRole('button',{name:'Walk up'}).focus();await user.keyboard('{ArrowUp}');expect(fixture.step).toHaveBeenCalledWith(0,-1);
  await user.click(within(walk).getByRole('button',{name:'Walk to Robot Observatory'}));
  expect(within(walk).getByRole('heading',{name:'Tara · Robot Observatory'})).toBeVisible();
  expect(within(walk).getByRole('link',{name:'Play game'})).toHaveAttribute('href','/explore/tech-5-ai-or-automatic?level=1');
  await user.click(within(walk).getByRole('button',{name:'Ask for a tip'}));
  expect(within(walk).getByText(/An AI can learn from examples/)).toBeVisible();
  await user.click(within(walk).getByRole('button',{name:'Walk to Nature Reserve'}));expect(within(walk).getByRole('heading',{name:'Nila · Nature Reserve'})).toBeVisible();
  await user.click(within(walk).getByRole('button',{name:'Open trail'}));expect(onSelect).toHaveBeenCalledWith('twau');
  await user.click(screen.getByRole('button',{name:'Map'}));expect(fixture.dispose).toHaveBeenCalled();expect(screen.getByRole('button',{name:'Visit Puzzle Plaza · Maths Quest'})).toBeVisible();
 });
 it('opens an actual game within a world and returns to the same mentor',{timeout:15000},async()=>{
  fixture.fail=false;const user=userEvent.setup();
  const original=HTMLDialogElement.prototype.showModal,close=HTMLDialogElement.prototype.close;
  HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
  HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
  try{
   render(<ProgressProvider><MemoryRouter><WorldMap grade={5} selected="tech" onSelect={vi.fn()} finished={[]}/></MemoryRouter></ProgressProvider>);
   await user.click(screen.getByRole('button',{name:'Walk with explorer'}));
   const walk=await screen.findByTestId('walk-world');
   await user.click(within(walk).getByRole('button',{name:'Walk to Robot Observatory'}));
   await user.click(within(walk).getByRole('button',{name:'Play here'}));
   const modal=await screen.findByRole('dialog',{}, {timeout:10000});
   expect(within(modal).getByRole('button',{name:'Test my setup'})).toBeInTheDocument();
   await user.click(within(modal).getByRole('button',{name:'Back to island'}));
   expect(within(walk).getByRole('heading',{name:'Tara · Robot Observatory'})).toBeVisible();
  }finally{HTMLDialogElement.prototype.showModal=original;HTMLDialogElement.prototype.close=close;}
 });
 it('returns to equivalent 2D destinations on renderer failure',async()=>{
  fixture.fail=true;const user=userEvent.setup();
  render(<ProgressProvider><MemoryRouter><WorldMap grade={3} selected="maths" onSelect={vi.fn()} finished={[]}/></MemoryRouter></ProgressProvider>);
  await user.click(screen.getByRole('button',{name:'Walk with explorer'}));expect(await screen.findByText(/3D is unavailable/)).toBeVisible();expect(screen.getByRole('button',{name:'Visit Puzzle Plaza · Maths Quest'})).toBeVisible();
 });
});
