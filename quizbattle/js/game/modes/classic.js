export const rank=players=>players.slice().sort((a,b)=>b.score-a.score||(a.rank||999)-(b.rank||999)).map((p,i)=>({...p,prevRank:p.rank,rank:i+1}))
