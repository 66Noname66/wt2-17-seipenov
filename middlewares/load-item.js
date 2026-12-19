import {get} from '../services/teams.service.js'
export default async function loadItem(req,res,next){
  req.item=await get(req.params.id)
  next()
}
