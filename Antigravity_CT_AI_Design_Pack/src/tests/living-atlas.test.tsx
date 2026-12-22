import {render,screen,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe,it,expect,vi} from 'vitest';
import {WorldMap} from '@/features/universe/WorldMap';
import {ATLAS_POSTERS} from '@/features/universe/atlas';
import {PLACES,ISLANDS} from '@/features/universe/places';
import {MemoryRouter} from 'react-router-dom';
import {ProgressProvider} from '@/features/progress/ProgressContext';
import {AppRoutes} from '@/app/App';

describe('Living Atlas non-WebGL equivalent',()=>{
 for(const grade of [3,4,5] as const){
  it('uses grade '+grade+' original poster and all four accessible destinations',async()=>{
   const onSelect=vi.fn(),user=userEvent.setup();
   const {container}=render(<WorldMap grade={grade} selected="maths" onSelect={onSelect} finished={['tech']}/>);
   expect(screen.getByRole('heading',{name:ISLANDS[grade].name})).toBeVisible();
   expect(container.querySelector('.atlas-poster img')).toHaveAttribute('src',ATLAS_POSTERS[grade]);
   expect(screen.getByRole('button',{name:'Map'})).toHaveAttribute('aria-pressed','true');
   for(const p of PLACES){
    const button=screen.getByRole('button',{name:'Visit '+p.name+' · '+p.short+(p.id==='tech'?' · Trail complete':'')});
    expect(button).toBeVisible();button.focus();await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith(p.id);
   }
   expect(onSelect).toHaveBeenCalledTimes(4);
  });
 }
 it('routes a selected Grade 5 destination from the actual homepage',async()=>{
  const user=userEvent.setup();
  render(<ProgressProvider><MemoryRouter initialEntries={['/']}><AppRoutes/></MemoryRouter></ProgressProvider>);
  const home=screen.getByRole('region',{name:'Explore your world'});
  await user.click(within(home).getByRole('button',{name:'Grade 5'}));
  expect(within(home).getByRole('heading',{name:'Future Frontier'})).toBeVisible();
  await user.click(within(home).getByRole('button',{name:'Visit Robot Observatory · Future Tech'}));
  expect(await screen.findByRole('link',{name:'Start next game'},{timeout:4000})).toHaveAttribute('href','/explore/tech-5-ai-or-automatic?level=1');
 });
});
