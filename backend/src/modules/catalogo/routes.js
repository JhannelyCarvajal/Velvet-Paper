import {Router} from "express";
import * as controller from "./controller.js";
import {service} from "./service.js";
const router=Router();
router.get("/",controller.list);
router.get("/media/:id/:index",async(req,res,next)=>{
  try{
    const image=await service.image(req.params.id,req.params.index);
    const match=image?.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/s);
    if(!match)return res.sendStatus(404);
    res.type(match[1]).send(Buffer.from(match[2],"base64"));
  }catch(error){next(error)}
});
router.get("/:id",controller.detail);
export default router;
