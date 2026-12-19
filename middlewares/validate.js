export const validate = schema => (req,res,next) => {
  const errors = {}, values = {}
  for(const [key,rule] of Object.entries(schema)){
    const raw = req.method==='GET'?req.query[key]:req.body?.[key]
    const v = typeof raw==='string'?raw.trim():raw
    const {type,min,max,required,options} = rule
    if(v==null || v===''){
      if(required) errors[key]='Required'
      continue
    }
    if(typeof v!=='string' && !(typeof v==='number' && ['number','integer'].includes(type))){
      errors[key]='Enter one value'
      continue
    }
    let value=v
    if(type==='number'||type==='integer'){
      value=Number(v)
      if(!Number.isFinite(value) || (type==='integer' && !Number.isInteger(value))) errors[key]='Enter a valid '+type
    }
    if(type==='enum' && !options.includes(v)) errors[key]='Select a listed option'
    if(type==='date' && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || !Number.isFinite(Date.parse(v)) ||
       new Date(v).toISOString().slice(0,10)!==v)) errors[key]='Invalid date'
    const size=type==='string'?v.length:value
    if(!errors[key] && (size<min || size>max)) errors[key]='Allowed range '+min+' – '+max+(type==='string'?' characters':'')
    values[key]=value
  }
  if(Object.keys(errors).length) return next(Object.assign(new Error('Check the highlighted fields.'),{status:400,errors}))
  req.validated=values
  next()
}
