export const position=(points,finish)=>Math.max(0,Math.min(100,100*points/Math.max(1,finish)))
export const track=(rows,finish)=>rows.slice(0,10).map(r=>({...r,position:position(r.score,finish),before:position(r.score-(r.points||0),finish)}))
