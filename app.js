import express from 'express'
import {fileURLToPath} from 'node:url'
import pages from './routes/pages.routes.js'
import teams from './routes/teams.routes.js'
import api from './routes/api.routes.js'
import calculator from './routes/calculator.routes.js'
import logger from './middlewares/logger.js'
import notFound from './middlewares/not-found.js'
import errorHandler from './middlewares/error-handler.js'
const app=express()
app.set('view engine','ejs')
app.set('views',fileURLToPath(new URL('./views',import.meta.url)))
Object.assign(app.locals,{message:'',errors:{}})
app.use(express.urlencoded({extended:false}),express.json(),express.static(fileURLToPath(new URL('./public',import.meta.url))))
app.use(logger)
app.use('/',pages)
app.use('/teams',teams)
app.use('/api',api)
app.use('/calculator',calculator)
app.use(notFound)
app.use(errorHandler)
export default app
