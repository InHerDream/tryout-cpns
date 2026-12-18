import {test} from 'node:test';
import {stripTypeScriptTypes as strip} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHmac,createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const load=p=>strip(readFileSync(new URL('../functions/'+p+'.ts',import.meta.url),'utf8').replace(/^import .*$/gm,'').replaceAll('export ',''));
const invoice='DK'+'A'.repeat(26);
const path='/functions/v1/doku-notifikasi';
const post=(body,headers={})=>new Request('https://example.invalid/',{body,headers,method:'POST'});
function setup({enabled=true,authorized=true,url='https://checkout.doku.com/test',existing=false,production=true,releaseApproved=true}={}) {
  const Deno={env:{get:k=>({DOKU_CLIENT_ID:'test',DOKU_SECRET_KEY:'testkey',DOKU_PRODUKSI:String(production),DOKU_ENABLED:String(enabled),DOKU_QRIS_RELEASE_APPROVED:String(releaseApproved)})[k]},serve:fn=>fn};
  const counts={orders:0,fetches:0,paid:0,rpc:0};const requestIds=[];
  let settled=false;
  const sb={
    pengguna:async()=>({ok:authorized,data:authorized?{id:'1'}:null}),
    rpc:async()=>{counts.orders++;return {ok:true,data:{order_id:invoice,jumlah:79000,data_gateway:existing?{checkout_url:url}:null}}},
    ubahService:async()=>({ok:true}),
    rpcService:async(_,data)=>{counts.rpc++;if(data.nominal!==79000)return {ok:false};if(!settled){counts.paid++;settled=true;}return {ok:true}}
  };
  const fake=async(dest,opts)=>{
    counts.fetches++;assert.equal(dest,'https://api.doku.com/checkout/v1/payment');
    const payload=JSON.parse(opts.body); const order=payload.order;assert.equal(order.amount,79000);assert.equal(Object.hasOwn(payload.payment,'payment_method_types'),false);
    const digest=createHash('sha256').update(opts.body).digest('base64');
    const signature=createHmac('sha256','testkey').update('Client-Id:test\nRequest-Id:'+opts.headers['Request-Id']+'\nRequest-Timestamp:'+opts.headers['Request-Timestamp']+'\nRequest-Target:/checkout/v1/payment\nDigest:'+digest).digest('base64');
    assert.equal(opts.headers.Signature,'HMACSHA256='+signature);
    assert.match(opts.headers['Request-Id'],/^[0-9a-f-]{36}$/);requestIds.push(opts.headers['Request-Id']);
    assert.equal(order.invoice_number,invoice);assert.equal(order.auto_redirect,true);
    assert.equal(order.callback_url,'https://pastiasn.id/app/beli/abc?doku=kembali');assert.equal(order.callback_url_result,order.callback_url);
    return Response.json({response:{order,payment:{url}}});
  };
  const handler=name=>new Function('Deno','json','sb','samaAman','CORS','fetch',load('_bersama/doku')+'\nreturn '+load('doku-'+name+'/index').trim())(Deno,(x,status=200)=>Response.json(x,{status}),sb,(a,b)=>a===b,{},fake);
  const pay=handler('buat'),notify=handler('notifikasi');
  async function send({status='SUCCESS',amount=79000,valid=true,currency='IDR',client='test',inv=invoice,qris=false}={}){
    const body=JSON.stringify({...qris?{service:{id:'QRIS'},acquirer:{id:'DOKU'},channel:{id:'QRIS_DOKU'},additional_info:{origin:{apiFormat:'SNAP'}}}:{},order:{invoice_number:inv,amount,currency},transaction:{status}});
    const digest=createHash('sha256').update(body).digest('base64');
    const sig=createHmac('sha256','testkey').update('Client-Id:test\nRequest-Id:id\nRequest-Timestamp:time\nRequest-Target:'+path+'\nDigest:'+digest).digest('base64');
    return (await notify(post(body,{'Client-Id':client,'Request-Id':'id','Request-Timestamp':'time',Signature:valid?'HMACSHA256='+sig:'invalid'}))).status;
  }
  return {pay,send,counts,requestIds};
}
test('checkout uses server amount, fixed invoice and DOKU HTTPS URL',async()=>{const f=setup();const r=await f.pay(post('{"paket_id":"abc","amount":1}'));assert.equal(r.status,200);assert.equal((await r.json()).redirect_url,'https://checkout.doku.com/test');});
test('rollout switch blocks orders',async()=>{const f=setup({enabled:false});assert.equal((await f.pay(post('{"paket_id":"abc"}'))).status,503);assert.equal(f.counts.orders,0)});
test('production required',async()=>{const f=setup({production:false});assert.equal((await f.pay(post('{"paket_id":"abc"}'))).status,503);assert.equal(f.counts.orders,0)});
test('anonymous cannot initiate payment',async()=>{const f=setup({authorized:false});assert.equal((await f.pay(post('{"paket_id":"abc"}'))).status,401);assert.equal(f.counts.orders,0)});
test('invalid redirect domain rejected',async()=>{const f=setup({url:'https://checkout.doku.com.evil.invalid/'});assert.equal((await f.pay(post('{"paket_id":"abc"}'))).status,502)});
test('existing invoice URL reused',async()=>{const f=setup({existing:true});assert.equal((await f.pay(post('{"paket_id":"abc"}'))).status,200);assert.equal(f.counts.fetches,0)});
test('forged signature never reaches settlement RPC',async()=>{const f=setup();assert.equal(await f.send({valid:false}),401);assert.equal(f.counts.rpc,0)});
test('wrong merchant never reaches settlement RPC',async()=>{const f=setup();assert.equal(await f.send({client:'other'}),401);assert.equal(f.counts.rpc,0)});
test('pending notification does not settle',async()=>{const f=setup();assert.equal(await f.send({status:'PENDING'}),200);assert.equal(f.counts.rpc,0)});
test('signed success invokes settlement, duplicate uses idempotent mock',async()=>{const f=setup();assert.equal(await f.send(),200);assert.equal(await f.send(),200);assert.equal(f.counts.paid,1);assert.equal(f.counts.rpc,2)});
test('signed wrong amount cannot settle',async()=>{const f=setup();assert.equal(await f.send({amount:1}),500);assert.equal(f.counts.paid,0)});
test('wrong currency and malformed invoice rejected',async()=>{const f=setup();assert.equal(await f.send({currency:'USD'}),400);assert.equal(await f.send({inv:'x'}),400);assert.equal(f.counts.rpc,0)});
test('webhook handles in-flight payments when new checkout disabled',async()=>{const f=setup({enabled:false});assert.equal(await f.send(),200);assert.equal(f.counts.paid,1)});

test('signed QRIS notification in documented non-SNAP envelope settles exactly once',async()=>{const f=setup();assert.equal(await f.send({qris:true}),200);assert.equal(await f.send({qris:true}),200);assert.equal(f.counts.paid,1);});

test('status check is read-only and reflects disabled checkout', async()=>{const f=setup({enabled:false});const r=await f.pay(post('{"action":"status"}'));assert.equal(r.status,200);assert.equal((await r.json()).enabled,false);assert.equal(f.counts.orders,0);assert.equal(f.counts.fetches,0);});
test('status check reports enabled without creating an invoice',async()=>{const f=setup();const r=await f.pay(post('{"action":"status"}'));assert.equal((await r.json()).enabled,true);assert.equal(f.counts.orders,0);});
test('unauthenticated status does not disclose checkout configuration',async()=>{const f=setup({authorized:false});assert.equal((await f.pay(post('{"action":"status"}'))).status,401);});

test('release approval required even if checkout flag on',async()=>{const f=setup({releaseApproved:false});const r=await f.pay(post('{"paket_id":"abc"}'));assert.equal(r.status,503);assert.equal(f.counts.orders,0);});

test('retry for the same invoice sends a fresh Request-Id',async()=>{const f=setup();await f.pay(post('{"paket_id":"abc"}'));await f.pay(post('{"paket_id":"abc"}'));assert.equal(f.requestIds.length,2);assert.notEqual(f.requestIds[0],f.requestIds[1]);});
