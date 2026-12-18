import {Router} from "express";import * as c from "./controller.js";const r=Router();r.get("/",c.list);r.get("/:id",c.detail);export default r;
