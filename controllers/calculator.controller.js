import {calculate} from '../lib/calculator.js'
import {validate} from '../lib/validate.js'
const rating={type:'number',required:true,min:0,max:4000}
const schema={ratingA:{...rating,label:'Rating A'},ratingB:{...rating,label:'Rating B'},
  result:{label:'Winner or draw',type:'enum',required:true,options:['a','draw','b']},
  k:{label:'K factor',type:'enum',required:true,options:['16','24','32']}}
export function calculator(req,res,next){
  Object.assign(res.locals,{schema,form:'calculator',action:'/calculator',heading:'Elo calculator',output:null,values:req.query})
  if(!res.locals.api && !Object.keys(req.query).length) return res.render('calculator')
  const {ok,values,errors}=validate(req.query)
  if(!ok) return next(Object.assign(new Error('Check the match inputs.'),{status:400,errors}))
  const output=calculate(values)
  if(res.locals.api) return res.json(output)
  res.render('calculator',{output})
}
