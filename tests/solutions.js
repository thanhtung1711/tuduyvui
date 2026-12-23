// One shortest answer per level, used by check-levels.js. Add one for each new level.
const r=(n,...b)=>({type:'repeat',n,body:b}),i=(...b)=>({type:'iftree',body:b}),F='forward',L='left',R='right';
module.exports={'pup-go':[F,F,F],'pup-turn':[F,F,R,F,F],'pup-left':[F,F,L,F,F],'pup-bone':[F,R,F,F,L,F,F],'pup-steps':[F,R,F,L,F,R,F],'pup-back':[L,L,F,L,L,F,F,F],
'pup-repeat':[r(6,F)],'pup-stairs':[r(3,F,R,F,L)],'pup-square':[r(4,F,F,R)],'pup-corner':[r(2,r(4,F),R)],'pup-nested':[r(4,r(4,F),R)],
'pup-if':[r(8,i(R),F)],'pup-if-left':[r(6,i(L),F)],'pup-if-back':[r(8,i(R,R),F)],'pup-if-end':[r(8,i(R),F),L,F,F],
'pup-up-stairs':[r(4,F,L,F,R)],'pup-u':[r(3,F,F,R)],'pup-c':[r(3,r(3,F),R)],'pup-long-l':[r(3,F),L,r(4,F)],'pup-round-trip':[r(2,F,F,r(2,F,F,R))],
'pup-if-ring':[r(9,F,i(R))],'pup-if-gate':[r(7,F,i(R))],'pup-if-spiral':[r(8,F,F,i(R))],'pup-if-lane':[r(6,F,i(R,F,L))],'pup-if-twice':[r(8,F,i(R),i(R))],'pup-if-dead-end':[r(9,F,i(L),i(L))]};
