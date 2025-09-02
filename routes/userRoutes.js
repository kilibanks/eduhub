import { Router } from "express";
import { handleRegister, handleLogin } from "../controllers/userController.js";

const userRouter = Router();

userRouter.route("/register").post(handleRegister);
userRouter.route("/login").post(handleLogin);

export default userRouter;
