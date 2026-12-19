import {Router} from 'express'
import * as teams from '../controllers/teams.controller.js'
import loadItem from '../middlewares/load-item.js'
import {validate} from '../middlewares/validate.js'
const router=Router()
const submit=[teams.form,validate(teams.schema),teams.save]
router.get('/',teams.list)
router.get('/new',teams.form)
router.post('/',...submit)
router.get('/:id',loadItem,teams.show)
router.get('/:id/edit',loadItem,teams.form)
router.post('/:id',loadItem,...submit)
router.post('/:id/delete',loadItem,teams.remove)
export default router
