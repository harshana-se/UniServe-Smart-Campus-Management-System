import express from "express";

import {

    createUserController,

    getAllUsersController,

    getUserByIdController,

    updateUserController,

    changeUserRoleController,

    deactivateUserController,

    activateUserController,

    getAllDepartmentsController

} from "../controllers/userController.js";

import {

    protect,

    authorizeRoles

} from "../middlewares/authMiddleware.js";

import {

    USER_ROLES

} from "../utils/userRoles.js";


const router = express.Router();


// Only System Administrators can manage users
const userManagers = authorizeRoles(

    USER_ROLES.SYSTEM_ADMIN

);


// CREATE USER
router.post(

    "/",

    protect,

    userManagers,

    createUserController

);


// GET ALL USERS
router.get(

    "/",

    protect,

    userManagers,

    getAllUsersController

);


// GET ALL DEPARTMENTS
router.get(

    "/departments",

    protect,

    userManagers,

    getAllDepartmentsController

);


// GET USER BY ID
router.get(

    "/:id",

    protect,

    userManagers,

    getUserByIdController

);


// UPDATE USER
router.patch(

    "/:id",

    protect,

    userManagers,

    updateUserController

);


// CHANGE USER ROLE
router.patch(

    "/:id/role",

    protect,

    userManagers,

    changeUserRoleController

);


// DEACTIVATE USER
router.patch(

    "/:id/deactivate",

    protect,

    userManagers,

    deactivateUserController

);


// ACTIVATE USER
router.patch(

    "/:id/activate",

    protect,

    userManagers,

    activateUserController

);


export default router;