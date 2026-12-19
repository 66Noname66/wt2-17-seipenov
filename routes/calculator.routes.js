import {Router} from 'express'
import {calculator} from '../controllers/calculator.controller.js'
export default Router().get('/',calculator)
