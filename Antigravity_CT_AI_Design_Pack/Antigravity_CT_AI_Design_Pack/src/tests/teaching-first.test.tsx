import {render,screen,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {beforeEach,describe,it,expect} from 'vitest';
import {MemoryRouter} from 'react-router-dom';
import {ProgressProvider} from '@/features/progress/ProgressContext';
import {AppRoutes} from '@/app/App';
const open=(route:string)=>render(<ProgressProvider><MemoryRouter initialEntries={[route]}><AppRoutes/></MemoryRouter></ProgressProvider>);
describe('Teaching first and focused grade navigation',()=>{
 beforeEach(()=>localStorage.clear());
 it('explains cipher rules before the task with specific controls',async()=>{
  const user=userEvent.setup();open('/maths/play/math-3-1-a');
  const intro=await screen.findByRole('region',{name:'Before you play'});
  expect(within(intro).getByText(/A becomes B, B becomes C/)).toBeVisible();
  await user.click(within(intro).getByText('How to play'));
  expect(within(intro).getByText(/letter/i,{selector:'details p'})).toBeVisible();
  expect(screen.getByText(/Encode SUN/)).toBeVisible();
  expect(screen.queryByRole('region',{name:'What I learnt'})).not.toBeInTheDocument();
 });
 it('only shows the selected trail and offers the map on demand',async()=>{
  const user=userEvent.setup();const {container}=open('/learning-path?grade=4&world=maths');
  expect(await screen.findByRole('heading',{name:'My learning path'})).toBeVisible();
  expect(container.querySelectorAll('.path-track-card')).toHaveLength(0);
  expect(container.querySelector('.atlas-poster')).not.toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Start next game'})).toBeVisible();
  await user.selectOptions(screen.getByRole('combobox',{name:'Learning world'}),'tech');
  expect(screen.getByRole('heading',{name:'Future Tech',exact:true})).toBeVisible();
  await user.click(screen.getByRole('button',{name:'Explore world map'}));
  expect(container.querySelector('.atlas-poster')).toBeInTheDocument();
  await user.click(screen.getByRole('button',{name:'Hide world map'}));
  expect(container.querySelector('.atlas-poster')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button',{name:'Free explore'}));
  expect(container.querySelector('.atlas-poster')).toBeInTheDocument();
 });
});
