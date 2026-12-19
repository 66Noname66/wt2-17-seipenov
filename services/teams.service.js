import {randomUUID} from 'node:crypto'
import {read, mutate} from '../models/teams.repository.js'

export const divisions = ['Premier','First']
export const sorts = ['rating','name','city','founded']
const fail = (name,message) => { throw Object.assign(new Error(message),{name}) }
function lookup(rows,id) {
  return rows.find(t=>t.id===id) || fail('NotFound','Team not found.')
}
export async function get(id) { return lookup(await read(),id) }
export async function list({q='',division='',sort='rating',order='desc',page='1',limit='6'}, paginate) {
  if(typeof q!=='string' || (division!=='' && !divisions.includes(division)) ||
    !sorts.includes(sort) || !['asc','desc'].includes(order) ||
    ![page,limit].every(v=>typeof v==='string' && /^[1-9]\d*$/.test(v) && Number.isSafeInteger(+v)) || +limit>100)
    fail('BadRequest','Check the division, sort field, order or page settings.')
  const rows = (await read()).filter(t=>(!division || t.division===division) &&
    [t.name,t.city,t.coach,t.division].some(s=>s.toLowerCase().includes(q.trim().toLowerCase())))
  rows.sort((a,b)=>(order==='asc'?1:-1)*(sort==='rating'?a.rating-b.rating:a[sort].localeCompare(b[sort])))
  return {teams:paginate?rows.slice((page-1)*limit,page*limit):rows,total:rows.length,
    page:+page,limit:+limit,filters:{q,division,sort,order,limit}}
}
export function save(values,id) {
  return mutate(rows=>{
    const current = id && lookup(rows,id)
    if(rows.some(t=>t.id!==id && t.name.toLowerCase()===values.name.toLowerCase()))
      fail('Conflict','A team with this name already exists.')
    const now = new Date().toISOString()
    const team = current || {id:randomUUID(),createdAt:now}
    Object.assign(team,values,{updatedAt:now})
    if(!current) rows.push(team)
    return team
  })
}
export function remove(id) {
  return mutate(rows=>{rows.splice(rows.indexOf(lookup(rows,id)),1)})
}
