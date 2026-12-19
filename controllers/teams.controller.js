import * as service from '../services/teams.service.js'
export const schema={
  name:{label:'Team name',type:'string',required:true,min:2,max:80},
  city:{label:'City',type:'string',required:true,min:2,max:60},
  division:{label:'Division',type:'enum',required:true,options:service.divisions},
  rating:{label:'Elo rating',type:'integer',required:true,min:0,max:4000},
  founded:{label:'Founded',type:'date',required:true,min:'1800-01-01',max:new Date().toISOString().slice(0,10)},
  coach:{label:'Head coach',type:'string',required:true,min:2,max:80}
}
export async function list(req,res){
  const data=await service.list(req.query,!res.locals.api || req.query.page!==undefined || req.query.limit!==undefined)
  if(res.locals.api) return res.json(data.teams)
  res.render('teams/list',{...data,divisions:service.divisions,sorts:service.sorts,
    link:p=>'/teams?'+new URLSearchParams({...data.filters,page:p}),message:req.query.msg==='deleted'?'Team deleted.':''})
}
export function show(req,res){
  if(res.locals.api) return res.json(req.item)
  const msg=req.query.msg
  res.render('teams/show',{team:req.item,schema,message:msg==='created'?'Team created.':msg==='updated'?'Team updated.':''})
}
export function form(req,res,next){
  Object.assign(res.locals,{schema,form:'teams/form',heading:req.item?'Edit team':'New team',
    action:'/teams'+(req.item?'/'+req.item.id:''),values:req.item||{}})
  if(req.method==='POST') return next()
  res.render('teams/form')
}
export async function save(req,res){
  const team=await service.save(req.validated,req.item?.id)
  res.redirect(303,'/teams/'+team.id+'?msg='+(req.item?'updated':'created'))
}
export async function remove(req,res){
  await service.remove(req.item.id)
  res.redirect(303,'/teams?msg=deleted')
}
