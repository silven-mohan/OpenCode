import { simulations } from '../levels/simulations.js';
import git from '../levels/level-two.js';
import setup from '../levels/level-three.js';
import commands from '../levels/level-four.js';
import github from '../levels/level-five.js';
import branches from '../levels/level-six.js';
import team from '../levels/level-seven.js';
import live from '../levels/contribution-topics.js';
import linkedin from '../levels/level-nine.js';

// Array order drives navigation. Persist IDs so a future reorder preserves meaning.
export const curriculum=[null,[{id:'permissions',actions:[null],checks:[['Which copy of Hello World is open source?',['A · I can only read the code.','B · I can use, read, change and share the code.'],1,'The licence permits use, changes and sharing.']]}],
  git,setup,commands,github,branches,team,live,linkedin];

// Old page and check numbers refer to the original exercise, not the new screen.
const legacyPages=[null,[0],[0,1,1,1],[1,1,2,1],[0,1,2,3],[0,1,1,2],
  [0,0,1,2],[0,1,2,2],[0],[0]];
const legacyChecks=[null,[[0]],[[],[],[],[0,1,2]],[[],[],[],[0,0,1]],
  [[0,1,1],[0,0,0,0],[0,1,1],[0,1]],[[0,0,0],[0,0],[1,1,1],[0,0,1]],
  [[0,0,0],[1,1,1],[0,0,1,2],[0,0,1,1]],
  [[0,0,1],[0,0,0],[0,0,0,0,1],[0,1,3,3,0,1]],[[0,1,2]],[[0]]];

/** Resolve a v2 cursor or validate a current cursor against actual content. */
export function resolvePoint(n,point,legacy=false){
  if(!point||!Number.isInteger(point.step)||point.step<0)return;
  let {page,step,stage}=point;
  const topics=curriculum[n];
  if(legacy){
    if(!Number.isInteger(page)||!Number.isInteger(legacyPages[n][page]))return;
    const old=page;
    page=legacyPages[n][old];
    if(stage==='check'){
      if(n===3)page=[1,2,1][step];
      if(n===7&&old===3&&step>=4)page=3;
      step=legacyChecks[n][old][step];
      if(!Number.isInteger(step))return;
    }else if(step!==0)return;
  }else page=topics.findIndex(t=>t.id===point.topic);
  const topic=topics[page];
  if(!topic)return;
  let limit=0;
  if(stage==='practical'&&n!==8&&n!==1&&page===topics.length-1)limit=simulations[n]?.length||1;
  if(stage==='lesson')limit=topic.actions.length;
  if(stage==='check')limit=topic.checks.length;
  if(n===1&&stage==='projects')limit=1;
  if(n===8&&['selection','contribution'].includes(stage))limit=1;
  if(step<limit)return {topic:topic.id,page,stage,step};
}
