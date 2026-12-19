export default function errorHandler(err,req,res,next){
  if(res.headersSent) return next(err)
  const status=err.status || ({Conflict:409,NotFound:404,BadRequest:400}[err.name]) || 500
  if(status>=500) console.error(err.stack)
  const message=status>=500?'Unexpected server error.':err.message
  res.status(status)
  if(/^\/api(?:\/|$)/i.test(req.originalUrl)) return res.json({
    error:({404:'NotFound',400:'BadRequest',409:'Conflict'})[status] || 'Error',message,errors:err.errors})
  const form=res.locals.form
  const values=Object.fromEntries(Object.entries(req.method==='GET'?req.query:req.body||{})
    .filter(([,v])=>typeof v==='string'||typeof v==='number'))
  res.render(form && [400,409].includes(status)?form:'error',{status,message,errors:err.errors||{},values})
}
