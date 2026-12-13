import test from 'node:test';
import assert from 'node:assert/strict';
import {mountSensorIntegration} from '../src/sensor-integration.mjs';

function fixture() {
  let t = 0, serial = 0;
  const timers = new Map(), sockets = [], elements = new Map();
  const set = (fn, delay, repeat) => { const id = ++serial; timers.set(id,{fn, at:t+delay, repeat, delay}); return id; };
  function advance(ms) {
    const end=t+ms;
    while (true) {
      const next=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];
      if(!next) break;
      const [id,v]=next; t=v.at;
      if(v.repeat) v.at+=v.delay; else timers.delete(id);
      v.fn();
    }
    t=end;
  }
  class Socket {
    constructor(url){ this.url=url; sockets.push(this); }
    close(){ this.closed=true; }
    open(){ this.onopen?.(); }
    message(data){this.onmessage?.({data:JSON.stringify(data)});}
  }
  const root={getElementById(id){if(!elements.has(id))elements.set(id,{value:'',textContent:'',addEventListener(){}});return elements.get(id);}};
  const env={WebSocket:Socket, performance:{now:()=>t},setTimeout:(f,d)=>set(f,d,false),setInterval:(f,d)=>set(f,d,true),clearTimeout:id=>timers.delete(id),clearInterval:id=>timers.delete(id),confirm:()=>true};
  const api=mountSensorIntegration(root,env);
  const sample=(seq=1, ready=true)=>({type:'sample',tilt_deg:42.5,seq,t_ms:seq*40,calibration_ready:ready,ax:1});
  return {api,advance,sockets,sample,el:id=>root.getElementById(id)};
}
test('SoftAP endpoint, status message, fresh angle, and stale hiding within 500 ms',()=>{
 const f=fixture(); f.api.connectSensor(); const s=f.sockets[0]; assert.equal(s.url,'ws://192.168.4.1:8765/'); s.open(); s.message({type:'status',status:'ready'}); s.message(f.sample()); assert.match(f.el('sensorInclination').textContent,/42.5/); f.advance(475); assert.match(f.el('sensorInclination').textContent,/--/); assert.match(f.el('sensorDataStatus').textContent,/Stale/);
});
test('silent socket is retired and reconnects; manual disconnect cancels retries',()=>{
 const f=fixture(); f.api.connectSensor(); const s=f.sockets[0]; s.open(); s.message(f.sample()); f.advance(5000); assert.equal(s.closed,true); f.advance(1000); assert.equal(f.sockets.length,2); f.api.disconnectSensor(); f.advance(20000); assert.equal(f.sockets.length,2);
});
test('uncalibrated and duplicate readings do not expose unsafe or stale angle',()=>{
 const f=fixture(); f.api.connectSensor(); const s=f.sockets[0]; s.open(); s.message(f.sample(1,false)); assert.match(f.el('sensorInclination').textContent,/--/); s.message(f.sample(2)); f.advance(400); s.message(f.sample(2)); f.advance(75); assert.match(f.el('sensorInclination').textContent,/--/);
});
test('raw log captures axes, duplicates, gaps, disconnection, timestamps and duration',()=>{
 const f=fixture(); f.api.connectSensor(); const s=f.sockets[0]; s.open(); f.api.startLog(); s.message(f.sample(1)); f.advance(40); s.message(f.sample(1)); f.advance(80); s.message(f.sample(4)); s.onerror(); f.api.stopLog(); const rows=f.api.getLog(); const samples=rows.filter(r=>r.log_event==='sample'); assert.equal(samples.length,3); assert.equal(samples[0].payload.ax,1); assert.equal(samples[1].duplicate,true); assert.equal(samples[2].gap_before,2); assert.ok(rows.some(r=>r.log_event==='connection_lost')); assert.equal(rows.at(-1).host_elapsed_ms,120);
});
test('no first sample and failed handshake trigger reconnect',()=>{
 const f=fixture(); f.api.connectSensor(); f.advance(10000); assert.equal(f.sockets[0].closed,true); f.advance(1000); f.sockets[1].open(); f.advance(15000); assert.equal(f.sockets[1].closed,true);
});

test('displays and records X, Y, and Z sensor axes', () => {
 const f=fixture(); f.api.connectSensor(); const s=f.sockets[0]; s.open();
 f.api.startLog();
 s.message({...f.sample(1),ax:0.1,ay:0.2,az:0.3});
 assert.match(f.el('sensorAxisX').textContent,/0.100/);
 assert.match(f.el('sensorAxisY').textContent,/0.200/);
 assert.match(f.el('sensorAxisZ').textContent,/0.300/);
 const row=f.api.getLog().find(r=>r.log_event==='sample');
 assert.equal(row.payload.ax,0.1);
 assert.equal(row.payload.ay,0.2);
 assert.equal(row.payload.az,0.3);
});
