import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import {mkdtemp,copyFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=await mkdtemp(join(tmpdir(),'league-'))
process.env.TEAMS_FILE=join(dir,'teams.json')
await copyFile('data/teams.json',process.env.TEAMS_FILE)
after(()=>rm(dir,{recursive:true,force:true}))
const client=request((await import('../app.js')).default)
const team={name:'<script>alert(1)</script>',city:'Astana',coach:'Alex Li',division:'First',rating:'1500',founded:'2020-01-01'}
test('Search ignores case',async()=>{
 const r=await client.get('/api/teams?q=ASTANA').expect(200)
 assert.equal(r.body[0].city,'Astana')
})
test('Filter and sort',async()=>{
 const {body}=await client.get('/api/teams?division=First&order=asc').expect(200)
 assert.ok(body.length>1 && body.every((t,i)=>t.division==='First' && (!i||body[i-1].rating<=t.rating)))
})
test('Bad query options',async()=>{
 for(const q of ['sort=id','order=up','division=unknown','limit=0']) await client.get('/api/teams?'+q).expect(400)
})
test('Missing API records',async()=>{
 for(const path of ['/api/unknown','/api/teams/missing']) assert.equal((await client.get(path).expect(404)).body.error,'NotFound')
})
test('Elo endpoint',async()=>{
 const r=await client.get('/api/calculate?ratingA=1500&ratingB=1500&result=a&k=32').expect(200)
 assert.equal(r.body.newRatingA,1516)
 await client.get('/api/calculate').expect(400)
})
test('Validator collects field errors and keeps input',async()=>{
 const r=await client.post('/teams').type('form').send({...team,rating:'1.5',founded:'2025-02-29'}).expect(400)
 for(const s of ['Invalid date','valid integer','Alex Li']) assert.ok(r.text.includes(s))
})
test('Create, escape, reject duplicate, edit and delete',async()=>{
 const r=await client.post('/teams').type('form').send(team).expect(303)
 const path=r.headers.location.split('?')[0]
 await client.get(path).expect(200,/&lt;script&gt;/)
 await client.post('/teams').type('form').send(team).expect(409)
 await client.post(path).type('form').send({...team,rating:'-1'}).expect(400)
 await client.post(path).type('form').send({...team,rating:'1800'}).expect(303)
 assert.equal((await client.get('/api'+path)).body.rating,1800)
 await client.post(path+'/delete').expect(303)
 await client.get(path).expect(404)
})
