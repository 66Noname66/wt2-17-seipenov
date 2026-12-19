import {Router} from 'express'
import {list,show} from '../controllers/teams.controller.js'
import {calculator} from '../controllers/calculator.controller.js'
import loadItem from '../middlewares/load-item.js'
const router=Router()
router.use((req,res,next)=>{res.locals.api=true;next()})
router.get('/teams',list)
router.get('/teams/:id',loadItem,show)
router.get('/calculate',calculator)
export default router
