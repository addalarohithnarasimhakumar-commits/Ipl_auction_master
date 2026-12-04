const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const PORT = process.env.PORT || 3000;
app.use(express.static('public'));
app.get('/health', (_req, res) => res.json({ ok: true, app: 'IPL Auction Masters' }));

const TEAM_NAMES = ['Chennai Super Kings','Mumbai Indians','Royal Challengers Bengaluru','Kolkata Knight Riders','Sunrisers Hyderabad','Rajasthan Royals','Delhi Capitals','Punjab Kings'];
const TEAM_SHORT = ['CSK','MI','RCB','KKR','SRH','RR','DC','PBKS'];
// Illustrative player pool for gameplay. Update/verify rosters and prices before using as an official 2026 roster.
const PLAYERS = [
  ['Virat Kohli','India','Batter',2.0,18],['Rohit Sharma','India','Batter',2.0,16],['MS Dhoni','India','Wicketkeeper',1.5,8],['Jasprit Bumrah','India','Bowler',2.0,18],['Hardik Pandya','India','All-rounder',2.0,14],['Suryakumar Yadav','India','Batter',2.0,14],['Ravindra Jadeja','India','All-rounder',2.0,12],['Rishabh Pant','India','Wicketkeeper',2.0,14],['Shubman Gill','India','Batter',2.0,14],['Sanju Samson','India','Wicketkeeper',2.0,12],
  ['AB de Villiers','South Africa','Batter',2.0,12],['Chris Gayle','West Indies','Batter',2.0,10],['David Warner','Australia','Batter',2.0,10],['Kane Williamson','New Zealand','Batter',1.5,8],['Andre Russell','West Indies','All-rounder',2.0,12],['Sunil Narine','West Indies','All-rounder',2.0,10],['Rashid Khan','Afghanistan','Bowler',2.0,14],['Kagiso Rabada','South Africa','Bowler',2.0,10],['Trent Boult','New Zealand','Bowler',2.0,10],['Pat Cummins','Australia','All-rounder',2.0,12],
  ['KL Rahul','India','Wicketkeeper',2.0,10],['Shreyas Iyer','India','Batter',2.0,10],['Yashasvi Jaiswal','India','Batter',2.0,12],['Ruturaj Gaikwad','India','Batter',2.0,10],['Rinku Singh','India','Batter',1.5,8],['Tilak Varma','India','Batter',1.5,8],['Axar Patel','India','All-rounder',2.0,9],['Kuldeep Yadav','India','Bowler',2.0,9],['Mohammed Siraj','India','Bowler',2.0,8],['Arshdeep Singh','India','Bowler',2.0,9],
  ['Jos Buttler','England','Wicketkeeper',2.0,12],['Phil Salt','England','Wicketkeeper',1.5,8],['Liam Livingstone','England','All-rounder',2.0,8],['Sam Curran','England','All-rounder',2.0,9],['Mitchell Starc','Australia','Bowler',2.0,10],['Glenn Maxwell','Australia','All-rounder',2.0,8],['Marcus Stoinis','Australia','All-rounder',2.0,8],['Travis Head','Australia','Batter',2.0,12],['Heinrich Klaasen','South Africa','Wicketkeeper',2.0,12],['Nicholas Pooran','West Indies','Wicketkeeper',2.0,12],
  ['Faf du Plessis','South Africa','Batter',1.5,9],['Quinton de Kock','South Africa','Wicketkeeper',1.5,9],['David Miller','South Africa','Batter',1.5,9],['Aiden Markram','South Africa','Batter',1.5,8],['Anrich Nortje','South Africa','Bowler',1.5,8],['Dale Steyn','South Africa','Bowler',1.5,10],['Hashim Amla','South Africa','Batter',1.0,8],['Morne Morkel','South Africa','Bowler',1.0,7],['Dwayne Bravo','West Indies','All-rounder',1.5,10],['Kieron Pollard','West Indies','All-rounder',1.5,10],['Dwayne Smith','West Indies','All-rounder',1.0,7],['Shimron Hetmyer','West Indies','Batter',1.5,8],['Evin Lewis','West Indies','Batter',1.0,7],['Dinesh Karthik','India','Wicketkeeper',1.0,8],['Suresh Raina','India','Batter',1.5,10],['Robin Uthappa','India','Wicketkeeper',1.0,8],['Shikhar Dhawan','India','Batter',1.5,9],['Ajinkya Rahane','India','Batter',1.0,7],['Ambati Rayudu','India','Batter',1.0,8],['Ishan Kishan','India','Wicketkeeper',1.5,9],['Prithvi Shaw','India','Batter',1.0,7],['Devdutt Padikkal','India','Batter',1.0,7],['Nitish Kumar Reddy','India','All-rounder',1.5,8],['Washington Sundar','India','All-rounder',1.5,8],['Shivam Dube','India','All-rounder',1.5,9],['Deepak Chahar','India','Bowler',1.5,8],['Bhuvneshwar Kumar','India','Bowler',1.5,9],['Yuzvendra Chahal','India','Bowler',1.5,9],['Varun Chakravarthy','India','Bowler',1.5,9],['Harbhajan Singh','India','Bowler',1.0,8],['Amit Mishra','India','Bowler',1.0,8],['Lasith Malinga','Sri Lanka','Bowler',1.5,10],['Muttiah Muralitharan','Sri Lanka','Bowler',1.0,9],['Mahela Jayawardene','Sri Lanka','Batter',1.0,8],['Kumar Sangakkara','Sri Lanka','Wicketkeeper',1.0,9],['Shane Watson','Australia','All-rounder',1.5,9],['Adam Gilchrist','Australia','Wicketkeeper',1.5,10],['Matthew Hayden','Australia','Batter',1.0,8],['Brett Lee','Australia','Bowler',1.0,8],['Shane Bond','New Zealand','Bowler',1.0,8],['Brendon McCullum','New Zealand','Wicketkeeper',1.5,9],['Ravichandran Ashwin','India','Bowler',1.5,9],['Shardul Thakur','India','All-rounder',1.0,8],['Harshal Patel','India','Bowler',1.0,8],['T Natarajan','India','Bowler',1.0,8],['Umran Malik','India','Bowler',1.0,7],['Chris Morris','South Africa','All-rounder',1.0,8],['Jason Holder','West Indies','All-rounder',1.0,8]
].map((p,i)=>({id:i+1,name:p[0],country:p[1],role:p[2],base:p[3],rating:p[4]}));

const rooms = new Map();
const timers = new Map();
const money = n => `₹${Number(n).toFixed(2)} Cr`;
const code = () => String(crypto.randomInt(100000, 1000000));
function squadAssessment(team) {
  const squad = team.squad;
  if (!squad.length) return { score: 0, averageRating: 0, balance: 'No players', roleCounts: { Batter: 0, 'All-rounder': 0, Bowler: 0, Wicketkeeper: 0 } };
  const roleCounts = { Batter: 0, 'All-rounder': 0, Bowler: 0, Wicketkeeper: 0 };
  squad.forEach(p => { roleCounts[p.role] = (roleCounts[p.role] || 0) + 1; });
  const averageRating = squad.reduce((sum, p) => sum + p.rating, 0) / squad.length;
  const overseas = squad.filter(p => p.country !== 'India').length;
  const keeperBonus = Math.min(1, roleCounts.Wicketkeeper) * 0.35;
  const roleBonus = (roleCounts.Batter >= 3 ? 0.35 : 0) + (roleCounts['All-rounder'] >= 1 ? 0.35 : 0) + (roleCounts.Bowler >= 3 ? 0.5 : 0) + (roleCounts.Wicketkeeper >= 1 ? 0.35 : 0);
  const squadSizeBonus = Math.min(squad.length, 15) * 0.12;
  const overseasPenalty = Math.max(0, overseas - 4) * 0.6;
  const score = Math.max(0, averageRating + roleBonus + keeperBonus + squadSizeBonus - overseasPenalty);
  const balance = overseas > 4 ? 'Overseas limit exceeded' : (roleCounts.Wicketkeeper && roleCounts.Bowler >= 3 && roleCounts.Batter >= 3 ? 'Well balanced' : 'Needs role balance');
  return { score: Number(score.toFixed(2)), averageRating: Number(averageRating.toFixed(2)), balance, roleCounts, overseas };
}
function safeRoom(room) {
  const standings = room.teams.map(t => ({ teamId: t.id, short: t.short, name: t.name, isAI: t.isAI, owner: t.owner, ...squadAssessment(t) })).sort((a,b) => b.score-a.score);
  return { code: room.code, status: room.status, standings, currentPlayer: room.currentPlayer, currentBid: room.currentBid,
    highestBidder: room.highestBidder, secondsLeft: room.secondsLeft, lotNumber: room.lotIndex + 1,
    totalLots: room.players.length, log: room.log.slice(-12), teams: room.teams.map(t => ({id:t.id,name:t.name,short:t.short,isAI:t.isAI,owner:t.owner,purse:t.purse,squad:t.squad})),
    players: room.players, sold: room.sold, unsold: room.unsold, auctioneer: 'AI Auctioneer' };
}
function emitRoom(room) { io.to(room.code).emit('state', safeRoom(room)); }
function log(room, message) { room.log.push({message, at:Date.now()}); if(room.log.length>60) room.log.shift(); }
function stopTimer(room) { if(timers.has(room.code)){clearInterval(timers.get(room.code));timers.delete(room.code);} }
function nextLot(room) {
  stopTimer(room);
  room.highestBidder = null; room.currentBid = 0; room.secondsLeft = 12;
  if(room.lotIndex >= room.players.length){ room.status='finished'; room.currentPlayer=null; const ranked=room.teams.map(t=>({team:t, ...squadAssessment(t)})).sort((a,b)=>b.score-a.score); room.winner=ranked[0]?.team.short||null; log(room,`Auction completed! ${room.winner || 'No'} wins on squad strength and balance score.`); emitRoom(room); return; }
  room.currentPlayer = room.players[room.lotIndex]; room.status='live';
  log(room,`AI Auctioneer: Up next — ${room.currentPlayer.name} (${room.currentPlayer.role}), base price ${money(room.currentPlayer.base)}.`);
  emitRoom(room);
  // AI teams can bid automatically. Each AI gets one considered bid per lot.
  room.teams.filter(t=>t.isAI).forEach((team, idx)=>{
    const delay = 1800 + idx*850 + Math.floor(Math.random()*900);
    setTimeout(()=>{ if(room.status==='live' && room.currentPlayer && room.currentPlayer.id===room.players[room.lotIndex]?.id) maybeAIBid(room,team.id); },delay);
  });
  const timer = setInterval(()=>{
    if(room.status!=='live'){stopTimer(room);return;}
    room.secondsLeft--;
    if(room.secondsLeft<=0) closeLot(room);
    else emitRoom(room);
  },1000);
  timers.set(room.code,timer);
}
function maybeAIBid(room, teamId) {
  if(room.status!=='live' || !room.currentPlayer) return;
  const team=room.teams.find(t=>t.id===teamId); if(!team || !team.isAI) return;
  const minNext=room.currentBid===0?room.currentPlayer.base:room.currentBid+room.increment;
  const maxSpend=Math.max(0,team.purse-((room.minSlots-1-team.squad.length)*0.2));
  if(minNext>maxSpend || team.squad.length>=25) return;
  const roleCount=team.squad.filter(p=>p.role===room.currentPlayer.role).length;
  const need=team.squad.length<8 || roleCount<2;
  const chance=need?0.48:0.16;
  if(Math.random()<chance && minNext<=Math.min(maxSpend,room.currentPlayer.rating*0.75+2)) {
    room.currentBid=Number(minNext.toFixed(2)); room.highestBidder=team.id; room.secondsLeft=8;
    log(room,`${team.short} (AI) bids ${money(room.currentBid)}.`); emitRoom(room);
  }
}
function closeLot(room) {
  stopTimer(room);
  if(room.highestBidder){
    const team=room.teams.find(t=>t.id===room.highestBidder);
    team.purse=Number((team.purse-room.currentBid).toFixed(2));
    team.squad.push({...room.currentPlayer, price:room.currentBid});
    room.sold.push({player:room.currentPlayer.name,team:team.short,price:room.currentBid});
    log(room,`SOLD! ${room.currentPlayer.name} to ${team.short} for ${money(room.currentBid)}.`);
  } else { room.unsold.push(room.currentPlayer.name); log(room,`UNSOLD! ${room.currentPlayer.name} receives no bids.`); }
  room.lotIndex++; emitRoom(room);
  setTimeout(()=>nextLot(room),2200);
}
function createRoom(socket,name) {
  let roomCode; do{roomCode=code();}while(rooms.has(roomCode));
  const room={code:roomCode,status:'lobby',players:PLAYERS.map(p=>({...p})),lotIndex:0,currentPlayer:null,currentBid:0,highestBidder:null,secondsLeft:12,increment:0.25,minSlots:11,log:[],sold:[],unsold:[],teams:TEAM_NAMES.map((n,i)=>({id:i,name:n,short:TEAM_SHORT[i],isAI:true,owner:null,purse:100,squad:[]})),members:new Map()};
  room.members.set(socket.id,{name,teamId:null}); rooms.set(roomCode,room); socket.join(roomCode);
  socket.emit('created',{code:roomCode,teamOptions:room.teams.map(t=>({id:t.id,name:t.name,short:t.short}))});
  log(room,`${name} created the room. Choose a team and invite friends.`); emitRoom(room);
}
io.on('connection',socket=>{
  socket.on('createRoom',({name})=>createRoom(socket,String(name||'Player').slice(0,18)));
  socket.on('joinRoom',({code:roomCode,name})=>{
    const room=rooms.get(String(roomCode||'').trim()); if(!room){socket.emit('errorMessage','Room not found. Check the code.');return;}
    if(room.status!=='lobby'){socket.emit('errorMessage','Auction has already started.');return;}
    if(room.members.size>=8){socket.emit('errorMessage','This room already has 8 human players.');return;}
    room.members.set(socket.id,{name:String(name||'Player').slice(0,18),teamId:null}); socket.join(room.code);
    socket.emit('joined',{code:room.code,teamOptions:room.teams.map(t=>({id:t.id,name:t.name,short:t.short}))});
    log(room,`${String(name||'Player').slice(0,18)} joined the room.`); emitRoom(room);
  });
  socket.on('selectTeam',({code:roomCode,teamId})=>{
    const room=rooms.get(String(roomCode)); if(!room||room.status!=='lobby')return;
    const member=room.members.get(socket.id); const team=room.teams.find(t=>t.id===Number(teamId));
    if(!member||!team)return;
    if(team.owner && team.owner!==socket.id){socket.emit('errorMessage','That team is already taken.');return;}
    if(member.teamId!==null){const old=room.teams.find(t=>t.id===member.teamId);if(old){old.owner=null;old.isAI=true;}}
    team.owner=socket.id;team.isAI=false;member.teamId=team.id;
    log(room,`${member.name} selected ${team.short}.`); emitRoom(room);
  });
  socket.on('startAuction',({code:roomCode})=>{
    const room=rooms.get(String(roomCode)); if(!room||room.status!=='lobby')return;
    const member=room.members.get(socket.id); if(!member || member.teamId===null){socket.emit('errorMessage','Choose your team before starting.');return;}
    if(room.members.size<1){socket.emit('errorMessage','At least one human player is required.');return;}
    room.status='ready'; log(room,'AI Auctioneer is preparing the auction.'); emitRoom(room); setTimeout(()=>nextLot(room),1500);
  });
  socket.on('bid',({code:roomCode})=>{
    const room=rooms.get(String(roomCode)); if(!room||room.status!=='live'||!room.currentPlayer)return;
    const member=room.members.get(socket.id); if(!member||member.teamId===null){socket.emit('errorMessage','Select a team first.');return;}
    const team=room.teams.find(t=>t.id===member.teamId); if(!team)return;
    const next=room.currentBid===0?room.currentPlayer.base:Number((room.currentBid+room.increment).toFixed(2));
    if(team.purse<next){socket.emit('errorMessage','Not enough purse for this bid.');return;}
    if(team.squad.length>=25){socket.emit('errorMessage','Your squad is full.');return;}
    room.currentBid=Number(next.toFixed(2)); room.highestBidder=team.id; room.secondsLeft=8;
    log(room,`${team.short} bids ${money(room.currentBid)}.`); emitRoom(room);
  });
  socket.on('disconnect',()=>{
    for(const room of rooms.values()){
      const member=room.members.get(socket.id); if(!member)continue;
      room.members.delete(socket.id);
      if(member.teamId!==null){const team=room.teams.find(t=>t.id===member.teamId);if(team&&room.status==='lobby'){team.owner=null;team.isAI=true;}}
      log(room,`${member.name} disconnected.`); emitRoom(room);
    }
  });
});
server.listen(PORT,()=>console.log(`IPL Auction Masters running on ${PORT}`));
