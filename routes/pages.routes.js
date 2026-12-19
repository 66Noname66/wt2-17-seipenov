import {Router} from 'express'
export default Router().get('/',(req,res)=>res.render('home')).get('/about',(req,res)=>res.render('about'))
